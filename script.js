const pdfInput = document.getElementById('pdf-input');
const uploadZone = document.getElementById('upload-zone');
const bookWrapper = document.getElementById('book-wrapper');
const flipbookElem = document.getElementById('flipbook');
const loadingMsg = document.getElementById('loading-msg');

let pageFlip = null;

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

pdfInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        uploadZone.classList.add('hidden');
        loadingMsg.classList.remove('hidden');
        
        const pdfData = await file.arrayBuffer();
        await renderFlipbook(pdfData);
    }
});

async function renderFlipbook(pdfData) {
    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
    const totalPages = pdf.numPages;
    
    // Clear previous content
    flipbookElem.innerHTML = '';

    for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport: viewport }).promise;

        const pageDiv = document.createElement('div');
        pageDiv.className = 'page';
        const img = document.createElement('img');
        img.src = canvas.toDataURL('image/png');
        pageDiv.appendChild(img);
        flipbookElem.appendChild(pageDiv);
    }

    initPageFlip(totalPages);
}

function initPageFlip(total) {
    loadingMsg.classList.add('hidden');
    bookWrapper.classList.remove('hidden');

    // Calculate dimensions based on screen
    const width = window.innerWidth > 600 ? 500 : window.innerWidth * 0.8;
    const height = window.innerWidth > 600 ? 700 : (window.innerWidth * 0.8) * 1.4;

    pageFlip = new St.PageFlip(flipbookElem, {
        width: width,
        height: height,
        size: "stretch",
        minWidth: 300,
        maxWidth: 1000,
        minHeight: 400,
        maxHeight: 1400,
        drawShadow: true,
        showCover: true,
        mobileScrollSupport: false
    });

    pageFlip.loadFromHTML(document.querySelectorAll('.page'));

    // Update page numbers
    document.getElementById('page-num').innerText = `1 / ${total}`;
    
    pageFlip.on('flip', (e) => {
        document.getElementById('page-num').innerText = `${e.data + 1} / ${total}`;
    });

    // Button Logic
    document.getElementById('prev-btn').addEventListener('click', () => {
        pageFlip.flipPrev();
    });

    document.getElementById('next-btn').addEventListener('click', () => {
        pageFlip.flipNext();
    });
}