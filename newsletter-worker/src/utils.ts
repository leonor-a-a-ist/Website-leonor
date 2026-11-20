/* ensures file names are in the format MM-YYYY-lang.pdf (e.g. 03-2024-pt.pdf) */
export const hasValidName = (name: string) => {
	return /^(0[1-9]|1[0-2])-\d{4}-(pt|en)\.pdf$/.test(name);
};

/* extracts month, year, language and date from the file name */
export const parseFileName = (fileName: string) => {
	const match = fileName.match(/^(0[1-9]|1[0-2])-(\d{4})-(pt|en)\.pdf$/);

	if (!match) return null;

	const [, month, year, lang] = match;

	return {
		month: parseInt(month),
		year: parseInt(year),
		lang: lang as 'pt' | 'en',
		date: new Date(`${year}-${month}-01`),
	};
};

/* gets the month name in the specified language (ex: "DEC." and "DEZ.") */
export const getMonthName = (month: number, lang: 'pt' | 'en') => {
	let name = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : 'en-US', { month: 'short' }).format(new Date(2000, month - 1));

	if (!name.endsWith('.')) {
		name += '.';
	}

	return name.toUpperCase();
};

/* check email format */
// to do
export const isValidEmail = (email: string) => {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(email);
};

/**
 * Checks whether a value is a valid calendar date in YYYY-MM-DD format.
 */
export const isValidDate = (value: unknown): value is string => {
	if (typeof value !== 'string') {
		return false;
	}

	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return false;
	}

	const date = new Date(`${value}T00:00:00.000Z`);

	return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

/**
 * Checks whether the end date is on or after the start date.
 */
export const hasValidDateRange = (startDate: string, endDate: string): boolean => {
	return endDate >= startDate;
};

/**
 * Checks whether a URL is valid and uses HTTPS.
 */
export const isValidHttpsUrl = (value: unknown): value is string => {
	if (typeof value !== 'string') {
		return false;
	}

	try {
		const url = new URL(value);

		return url.protocol === 'https:';
	} catch {
		return false;
	}
};
