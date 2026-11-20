import { Hono } from 'hono';
import { renderNewsletterList, uploadFunctions, pdfFunctions, recruitmentFunctions } from './fragments';

export const adminRoutes = new Hono();

adminRoutes.get('/', (c) => {
	// Set headers to prevent indexing and caching since this is an admin page
	c.header('X-Robots-Tag', 'noindex, nofollow');
	c.header('Cache-Control', 'no-store, no-cache');

	// Render the admin page with the necessary scripts and styles
	return c.html(/* html */ `
<!doctype html>

<html>
    <head>
        <meta charset="utf-8" />
        <title>Newsletter Admin</title>

        <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>

    <body class="bg-zinc-950 text-white font-sans p-10">

        <h1 class="mb-[5vh] text-5xl font-bold text-center text-blue-400 font-serif">
            Gestão do Website
        </h1>

        <div class="flex flex-col gap-[5vh] lg:flex-row lg:gap-[5vw]">
            <!-- NEWSLETTERS -->
            <div class="flex flex-col flex-1 p-20 border border-zinc-700 rounded-lg gap-[4vh] bg-zinc-900">
                <!-- UPLOAD -->
                <div class="flex flex-col justify-center gap-[2vh]">
                    <h2 class="text-3xl font-bold mb-[1vh] text-center">
                        Upload
                    </h2>

                    <input type="file" id="pdf" accept="application/pdf" />

                    <div class="items-center justify-center flex">
                        <button onclick="upload()" class="bg-blue-400 hover:bg-blue-500 text-black py-1 px-4 rounded">
                            Enviar PDF
                        </button>
                    </div>
                    
                    <!-- status message -->
                    <p id="status"></p>
                </div>

                <!-- LIST -->
                <div class="flex flex-col justify-center">
                    <h2 class="text-3xl font-bold mb-[3vh] text-center">
                        Newsletters atuais
                    </h2>

                    <div class="flex justify-center">
                        <!-- language dropdown -->
                        <select id="langFilter" onchange="load()" class="text-black rounded px-2 py-1 bg-gray-400">

                            <option value="pt" selected>Português</option>
                            <option value="en">Inglês</option>

                        </select>
                    </div>
                </div>

                <!-- uses a template to render each element in the list -->
                <ul id="list" class="p-0"></ul>
            </div>

            <!-- JOIN US -->
            <div class="flex flex-col flex-1 p-20 border border-zinc-700 rounded-lg gap-[5vh] bg-zinc-900">
                <h2 class="text-3xl font-bold text-center">Recrutamento</h2>

                <!-- toggle -->
                <label class="flex items-center justify-center gap-4 cursor-pointer">
                    <span>Fechado</span>
                    <input type="checkbox" id="recOpen" class="sr-only peer" onchange="updateFields()" />
                    <div class="relative w-11 h-6 bg-gray-400 rounded-full peer-checked:bg-blue-400
                                after:content-[''] after:absolute after:top-0.5 after:left-0.5
                                after:w-5 after:h-5 after:bg-white after:rounded-full
                                after:transition-all peer-checked:after:translate-x-5"></div>
                    <span>Aberto</span>
                </label>

                <!-- blocked when the toggle is off -->
                <div class="flex flex-col gap-[2vh]">
                    <!-- dates -->
                    <div class="flex gap-[1vw]">
                        <label class="flex flex-col flex-1 gap-1">
                            Início
                            <input type="date" id="recStart" oninput="updateFields()" disabled
                                class="text-black rounded px-2 py-1 bg-gray-300
                                       disabled:opacity-50 disabled:cursor-not-allowed" />
                        </label>
                        <label class="flex flex-col flex-1 gap-1">
                            Fim
                            <input type="date" id="recEnd" oninput="updateFields()" disabled
                                class="text-black rounded px-2 py-1 bg-gray-300
                                       disabled:opacity-50 disabled:cursor-not-allowed" />
                        </label>
                    </div>
                    <label class="flex flex-col gap-1">
                        Link do formulário
                        <input type="url" id="recForm" oninput="updateFields()" disabled
                            placeholder="https://airtable.com/..."
                            class="text-black rounded px-2 py-1 bg-gray-300
                                   disabled:opacity-50 disabled:cursor-not-allowed" />
                    </label>
                </div>

                <div class="flex justify-center">
                    <button id="recSave" onclick="saveRecruitment()" disabled
                        class="bg-blue-400 hover:bg-blue-500 text-black py-1 px-4 rounded
                               disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-400">
                        Guardar
                    </button>
                </div>
                <p id="recStatus" class="text-center"></p>

            </div>
        </div>

        <script>

            ${renderNewsletterList}

            ${uploadFunctions}

            ${pdfFunctions}

            ${recruitmentFunctions}

        </script>

    </body>
</html>
`);
});
