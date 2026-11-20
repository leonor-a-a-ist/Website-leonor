/*
 * Cloudflare Worker
 * manages newsletter files and metadata and provides API endpoints for the frontend to interact with the newsletters
 * the /admin, /delete and all /upload-* routes are protected by Cloudflare Access and require authentication
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { hasValidName, parseFileName, getMonthName, isValidEmail, isValidDate, hasValidDateRange, isValidHttpsUrl } from './utils';
import { adminRoutes } from './admin/admin';
import * as storage from './services/storage';
import * as database from './services/database';

const app = new Hono<{
	Bindings: {
		R2: R2Bucket;
		DB: D1Database;
	};
}>();

// Middleware for CORS - allows all origins, methods and headers
app.use(
	'*',
	cors({
		origin: '*',
		allowHeaders: ['Content-Type'],
		allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS', 'PATCH'],
	}),
);

// ---------------------------- ADMIN INTERFACE ---------------------------
/**
 * Admin interface route - serves the admin interface for managing newsletters
 */
app.route('/admin', adminRoutes);

// -------------------------------- ROUTES --------------------------------

/* ######################### NEWSLETTERS ######################### */

/**
 * upload PDF route - used to upload a new newsletter PDF to R2 storage
 * reveives the PDF file as a parameter
 */
app.post('/upload-pdf', async (c) => {
	const formData = await c.req.formData();
	const pdf_file = formData.get('pdf') as File;

	if (!pdf_file || !hasValidName(pdf_file.name)) {
		return c.json({ error: 'Invalid file. Expected a PDF named in the format MM-YYYY-lang.pdf (e.g. 03-2024-pt.pdf)' }, 400);
	}

	// saves the PDF file to R2 storage with the file name as the key
	await storage.savePdf(c.env, pdf_file);

	return c.json({ success: true, file: pdf_file.name });
});

/**
 * upload page route - used to upload each page of the PDF as a separate image (jpg)
 * receives as parameters the PDF file name, the page number and the page image file
 */
app.post('/upload-page', async (c) => {
	const formData = await c.req.formData();
	const pdf_name = formData.get('pdf_name') as string;
	const page_num = parseInt(formData.get('page_num') as string);
	const page_file = formData.get('page') as File;

	if (!pdf_name || !hasValidName(pdf_name) || !page_file || isNaN(page_num)) {
		return c.json({ error: 'Invalid parameters.' }, 400);
	}

	// saves the page image to R2 storage with a key in the format "pdfName-pX.jpg" (e.g. "03-2024-pt-p1.jpg")
	const pageKey = pdf_name.replace('.pdf', `-p${page_num}.jpg`);
	await storage.savePageImage(c.env, pageKey, page_file);

	return c.json({ success: true, page: page_num });
});

/**
 * upload finish route - finishes the upload process by saving the newsletter metadata to the D1 database
 * receives as parameters the PDF file name and the number of pages in the PDF
 */
app.post('/upload-finish', async (c) => {
	const { pdf_name, num_pages } = await c.req.json<{ pdf_name: string; num_pages: number }>();

	if (!pdf_name || !hasValidName(pdf_name) || isNaN(num_pages)) {
		return c.json({ error: 'Invalid parameters.' }, 400);
	}

	const parsed = parseFileName(pdf_name);
	if (!parsed) return c.json({ error: 'Could not parse filename.' }, 400);

	const { month, year, lang, date } = parsed;

	await database.insertNewsletter(c.env, {
		hover_title: `${getMonthName(month, lang)} ${year}`,
		date: date.toISOString().split('T')[0],
		fileKey: pdf_name,
		slug: pdf_name.replace(/\.pdf$/i, ''),
		num_pages,
		lang,
	});

	return c.json({ success: true, file: pdf_name, pages: num_pages });
});

/**
 * delete newsletter route - deletes a newsletter and its associated files from R2 and D1
 * receives as a parameter the PDF file name of the newsletter to be deleted
 */
app.delete('/delete/:filename', async (c) => {
	const filename = c.req.param('filename');

	if (!hasValidName(filename)) {
		return c.json({ error: 'Invalid filename.' }, 400);
	}

	// retrieves the number of pages for the newsletter from the database to know which files to delete from R2
	const result = (await database.getNewsletterPagesNum(c.env, filename)) as any;

	if (!result) return c.json({ error: 'Newsletter not found.' }, 404);

	// batch delete
	await storage.deleteNewsletterFiles(c.env, filename, result.num_pages);

	// deletes the newsletter metadata from the database
	await database.deleteNewsletterRow(c.env, filename);

	return c.json({ success: true, file: filename });
});

/**
 * get file route - retrieves a specific file (PDF or page image) from R2 storage
 * receives as a parameter the file name (ex: 03-2024-pt.pdf or 03-2024-pt-p1.jpg)
 */
app.get('/file/:filename', async (c) => {
	const fileName = c.req.param('filename');

	const object = await storage.getFile(c.env, fileName);
	if (!object) return c.text(`File not found: ${fileName}`, 404);

	const headers = new Headers();

	// copies the HTTP metadata from the R2 object to the response headers
	object.writeHttpMetadata(headers);

	// other headers for serving a file
	headers.set('Cache-Control', 'public, max-age=604800');
	headers.set('Accept-Ranges', 'bytes');
	headers.set('Cross-Origin-Resource-Policy', 'cross-origin');

	if (object.size) headers.set('Content-Length', object.size.toString());

	return new Response(object.body, { headers });
});

/**
 * get pages urls route - lists all page images urls for a specific newsletter
 * receives as a parameter the PDF file name
 */
app.get('/pages/:filename', async (c) => {
	const fileName = c.req.param('filename');

	if (!hasValidName(fileName)) return c.json({ error: 'Invalid file' }, 400);

	const result = (await database.getNewsletterPagesNum(c.env, fileName)) as any;

	// retrieves the number of pages for the newsletter from the database
	const numPages = result?.num_pages ?? 0;
	const origin = new URL(c.req.url).origin;

	// generates the URLs for each page image based on the PDF file name and the number of pages
	const pages = Array.from({ length: numPages }, (_, i) => `${origin}/file/${fileName.replace('.pdf', `-p${i + 1}.jpg`)}`);

	return c.json({ num_pages: numPages, pages });
});

/**
 * list newsletters route - lists all D1 database entries for newsletters, enriched with URLs for the pdf, cover and page
 * receives an optional query parameter "lang" to filter newsletters by language (pt or en) and an optional query parameter "visible" to filter by visibility (true or false)
 */
app.get('/newsletters', async (c) => {
	const lang = c.req.query('lang');
	const visible = c.req.query('visible');

	const result = (await database.listNewsletters(c.env, lang, visible)) as any;

	const origin = new URL(c.req.url).origin;
	const enriched = (result.results ?? []).map((n: any) => ({
		...n,
		file_url: `${origin}/file/${n.file_key}`, // URL to the PDF file
		cover_url: `${origin}/file/${n.file_key.replace('.pdf', '-p1.jpg')}`, // URL to the cover image
		pages_url: `${origin}/pages/${n.file_key}`, // URL to the list of page urls
	}));

	return c.json(enriched);
});

/**
 * patch visibility route - updates the visibility of a specific newsletter
 * receives as a parameter the PDF file name
 */
app.patch('/visibility/:filename', async (c) => {
	const fileName = c.req.param('filename');

	if (!hasValidName(fileName)) {
		return c.json({ error: 'Invalid filename.' }, 400);
	}

	// deletes the newsletter metadata from the database
	await database.toggleNewsletterVisibility(c.env, fileName);

	return c.json({ success: true, file: fileName });
});

/* ######################### JOIN US ######################### */

/* Subscribe to recruitment */
app.post('/subscribe-recruitment', async (c) => {
	let body: { email?: unknown };

	try {
		body = await c.req.json();
	} catch {
		return c.json({ error: 'Malformed request.' }, 400);
	}

	const { email } = body;

	if (typeof email !== 'string') {
		return c.json({ error: 'Invalid request.' }, 400);
	}

	if (!isValidEmail(email)) {
		return c.json({ error: 'Invalid email format.' }, 400);
	}

	try {
		await database.addSubscription(c.env, {
			email,
			subscribed_at: new Date().toISOString(),
			notification_count: 0,
		});
	} catch (error) {
		console.error('Error adding recruitment subscription:', error);

		return c.json({ error: 'Internal server error.' }, 500);
	}

	return c.json({ success: true, email }, 200);
});

/* to do: verificar */
/* List all subscriptions */
app.get('/all-subscriptions', async (c) => {
	try {
		const result = (await database.getSubscriptions(c.env)) as any;
		return c.json(result);
	} catch (error) {
		console.error('Error fetching all subscriptions:', error);
		return c.json({ error: 'Internal server error.' }, 500);
	}
});

/* TO DO: verificar */
/* Increment notification count for a specific email */
app.patch('/increment-notification/:email', async (c) => {
	const email = c.req.param('email');

	if (!isValidEmail(email)) {
		return c.json({ error: 'Invalid email format.' }, 400);
	}

	// verificar se email está na base de dados antes de incrementar
	const subscriptions = (await database.getSubscriptions(c.env)) as any;
	const subscriptionExists = subscriptions.some((sub: any) => sub.email === email);

	if (!subscriptionExists) {
		return c.json({ error: 'Email not found in subscriptions.' }, 404);
	}

	try {
		await database.incrementNotificationCount(c.env, email);
		return c.json({ success: true, email }, 200);
	} catch (error) {
		console.error('Error incrementing notification count:', error);
		return c.json({ error: 'Internal server error.' }, 500);
	}
});

/* Clear email notification count - when an already subscribed email is inserted again in the website */
/* Remove email from subscriptions when count reaches a certain threshold */

/**
 * Admin endpoint: replaces the entire recruitment configuration.
 *
 * When opening recruitment, all fields are required.
 * When closing recruitment, dates and application URL are cleared.
 */
app.put('/update-recruitment-config', async (c) => {
	let body: {
		is_open?: unknown;
		start_date?: unknown;
		end_date?: unknown;
		application_url?: unknown;
	};

	try {
		body = await c.req.json();
	} catch {
		return c.json({ error: 'Malformed JSON request.' }, 400);
	}

	const { is_open, start_date, end_date, application_url } = body;

	if (typeof is_open !== 'boolean') {
		return c.json({ error: '"is_open" must be a boolean.' }, 400);
	}

	// Closing recruitment clears the previous opening's details.
	if (!is_open) {
		try {
			await database.updateRecruitmentConfig(c.env, {
				is_open: false,
				start_date: null,
				end_date: null,
				application_url: null,
			});

			return c.json({
				success: true,
				config: {
					is_open: false,
					start_date: null,
					end_date: null,
					application_url: null,
				},
			});
		} catch (error) {
			console.error('Error closing recruitment:', error);

			return c.json(
				{
					error: 'Could not update recruitment configuration.',
				},
				500,
			);
		}
	}

	// Opening recruitment requires all configuration fields.
	if (typeof start_date !== 'string' || typeof end_date !== 'string' || typeof application_url !== 'string') {
		return c.json(
			{
				error: 'Opening recruitment requires start_date, end_date and application_url.',
			},
			400,
		);
	}

	// Validate dates and date range.
	if (!isValidDate(start_date) || !isValidDate(end_date)) {
		return c.json(
			{
				error: 'Dates must be valid and use YYYY-MM-DD format.',
			},
			400,
		);
	}

	if (!hasValidDateRange(start_date, end_date)) {
		return c.json(
			{
				error: 'end_date cannot be earlier than start_date.',
			},
			400,
		);
	}

	// Validate application URL.
	if (!isValidHttpsUrl(application_url)) {
		return c.json(
			{
				error: 'application_url must be a valid HTTPS URL.',
			},
			400,
		);
	}

	const parsedUrl = new URL(application_url);

	try {
		await database.updateRecruitmentConfig(c.env, {
			is_open: true,
			start_date,
			end_date,
			application_url: parsedUrl.toString(),
		});

		return c.json({
			success: true,
			config: {
				is_open: true,
				start_date,
				end_date,
				application_url: parsedUrl.toString(),
			},
		});
	} catch (error) {
		console.error('Error opening recruitment:', error);

		return c.json(
			{
				error: 'Could not update recruitment configuration.',
			},
			500,
		);
	}
});

/**
 * Public endpoint: retrieves the current recruitment configuration.
 */
app.get('/recruitment-config', async (c) => {
	try {
		const config = await database.getRecruitmentConfig(c.env);

		if (!config) {
			return c.json({ error: 'Recruitment configuration not found.' }, 500);
		}

		// Prevent browsers and intermediary caches from serving stale data.
		c.header('Cache-Control', 'no-store');

		return c.json({
			is_open: config.is_open === 1,
			start_date: config.start_date,
			end_date: config.end_date,
			application_url: config.application_url,
		});
	} catch (error) {
		console.error('Error fetching recruitment config:', error);

		return c.json({ error: 'Internal server error.' }, 500);
	}
});

export default app;
