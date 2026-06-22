// ==========================================================================
// 1. STATE & DATA INITIALIZATION (FETCH FROM EXTERNAL JSON)
// ==========================================================================
let hrhJobs = []; // Menampung data lowongan kerja dari berkas eksternal
let currentSelectedJobId = null;

// Fungsi asinkronus untuk mengambil data dari jobs.json
async function loadHrhJobsData() {
    try {
        const response = await fetch('./jobs.json');
        if (!response.ok) {
            throw new Error(`Gagal memuat basis data pekerjaan: ${response.status}`);
        }
        hrhJobs = await response.json();
        // Render data pertama kali setelah berhasil diunduh
        renderHrhJobs('all');
    } catch (error) {
        console.error("Error database rekrutmen:", error);
        const listContainer = document.getElementById('job-listings');
        if (listContainer) {
            listContainer.innerHTML = `<p style="color: #c0392b; padding: 20px; font-weight: 500;">Gagal memuat lowongan pekerjaan. Silakan segarkan halaman.</p>`;
        }
    }
}

// ==========================================================================
// 2. FUNGSI RENDER LIST LOWONGAN BERDASARKAN DIVISI (SITE / ENGINEERING)
// ==========================================================================
function renderHrhJobs(divisionFilter = 'all') {
    const listContainer = document.getElementById('job-listings');
    if (!listContainer) return;

    listContainer.innerHTML = '';
    
    const filteredJobs = divisionFilter === 'all' 
        ? hrhJobs 
        : hrhJobs.filter(job => job.division === divisionFilter);

    if (filteredJobs.length === 0) {
        listContainer.innerHTML = `<p style="color: #7f8c8d; padding: 20px; font-weight: 500;">Saat ini belum ada kebutuhan personil aktif untuk divisi ini.</p>`;
        return;
    }

    filteredJobs.forEach(job => {
        const card = document.createElement('div');
        card.classList.add('job-card');
        card.setAttribute('tabindex', '0');
        
        card.addEventListener('click', () => { openJobDetail(job.id); });
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { openJobDetail(job.id); }
        });

        card.innerHTML = `
            <div class="job-info">
                <h4>${job.title}</h4>

                <div class="job-meta">
                    <span>
                        <i class="fa-solid fa-business-time"></i>
                        ${job.type}
                    </span>

                    <span>
                        <i class="fa-solid fa-location-dot"></i>
                        ${job.location}
                    </span>
                </div>
            </div>

            <button class="btn-select-job" type="button" tabindex="-1">
                Apply
            </button>
        `;
        listContainer.appendChild(card);
    });
}

// ==========================================================================
// 3. TOGGLE KLIK FILTER TOMBOL DIVISION (MENGGUNAKAN EXPLICIT EVENT)
// ==========================================================================
function switchDivision(division, event) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Jika event dikirim secara eksplisit, gunakan targetnya
    if (event && event.target) {
        event.target.classList.add('active');
    } else if (window.event && window.event.target) {
        // Fallback cadangan untuk browser lama
        window.event.target.classList.add('active');
    }
    
    renderHrhJobs(division);
}

// ==========================================================================
// 4. LOGIKA SISTEM POPUP MODAL (DETAIL JOBDESK & REQUIREMENTS)
// ==========================================================================
function openJobDetail(jobId) {
    currentSelectedJobId = jobId;
    const job = hrhJobs.find(j => j.id === jobId);
    if (!job) return;
    
    document.getElementById('modalJobTitle').innerText = job.title;
    document.getElementById('modalJobType').innerHTML = `<i class="fa-solid fa-briefcase"></i> ${job.type}`;
    document.getElementById('modalJobLocation').innerHTML = `<i class="fa-solid fa-location-dot"></i> ${job.location}`;
    
    const descUl = document.getElementById('modalJobDesc');
    descUl.innerHTML = job.desc.map(item => `<li>${item}</li>`).join('');
    
    const reqUl = document.getElementById('modalJobReq');
    reqUl.innerHTML = job.req.map(item => `<li>${item}</li>`).join('');
    
    document.getElementById('modalDetailView').style.display = 'block';
    document.getElementById('modalFormView').style.display = 'none';
    
    document.getElementById('careerModal').classList.add('show');
    document.body.style.overflow = 'hidden'; 
}

function proceedToForm() {
    const job = hrhJobs.find(j => j.id === currentSelectedJobId);
    if (!job) return;

    const positionInput = document.getElementById('appliedPosition');
    if (positionInput) {
        positionInput.value = job.title;
    }

    document.getElementById('modalDetailView').style.display = 'none';
    document.getElementById('modalFormView').style.display = 'block';
}

function backToDetail() {
    document.getElementById('modalFormView').style.display = 'none';
    document.getElementById('modalDetailView').style.display = 'block';
}

function closeCareerModal() {
    document.getElementById('careerModal').classList.remove('show');
    document.body.style.overflow = 'auto'; 
}

function closeCareerModalOutside(event) {
    const modalContent = document.querySelector('.modal-content');
    if (modalContent && !modalContent.contains(event.target)) {
        closeCareerModal();
    }
}

// ==========================================================================
// 5. HANDLING SUBMIT LAMARAN VIA GMAIL
// ==========================================================================
function handleHrhSubmit(event) {
    event.preventDefault();

    const position = document.getElementById('appliedPosition').value;
    const name = document.getElementById('appName').value;
    const phone = document.getElementById('appPhone').value;
    const projectLink = document.getElementById('appLink').value; 
    const projectRecord = document.getElementById('appPitch').value; 

    if (!position) {
        alert("Silakan pilih lowongan terlebih dahulu!");
        return;
    }

    const emailHRD = "recruitment@hrhgroup.com"; 
    const emailSubject = `Application for Employment: ${position} - ${name}`;

    let emailBody = `Kepada Yth.\nTim HRD Recruitment\nHRH Group\n\n`;
    emailBody += `Dengan hormat,\n`;
    emailBody += `Melalui portal rekrutmen resmi, berikut adalah data aplikasi lamaran kerja saya untuk posisi yang tersedia:\n\n`;
    emailBody += `• Posisi yang Dilamar : ${position}\n`;
    emailBody += `• Nama Lengkap       : ${name}\n`;
    emailBody += `• Nomor Kontak/WA    : ${phone}\n\n`;
    emailBody += `COVER LETTER & PENGALAMAN PROYEK TERAKHIR:\n`;
    emailBody += `"${projectRecord}"\n\n`;
    emailBody += `TAUTAN DOKUMEN PENDUKUNG (CV & SERTIFIKASI KOMPETENSI):\n`;
    emailBody += `${projectLink}\n\n`;
    emailBody += `Besar harapan saya untuk dapat diberikan kesempatan mengikuti tahapan seleksi wawancara guna menjelaskan kompetensi saya secara lebih mendalam.\n\n`;
    emailBody += `Terima kasih atas perhatian dan waktunya.\n\n`;
    emailBody += `Hormat Saya,\n`;
    emailBody += `${name}`;

    const gmailUrl = `mailto:${emailHRD}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = gmailUrl;

    closeCareerModal();
    document.getElementById('hrhApplyForm').reset();
}

// ==========================================================================
// 6. INITIALIZE RUNNER SINGLE DOM CONTEXT
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Jalankan fungsi fetch data pekerjaan dari jobs.json eksternal
    loadHrhJobsData();

    // Setup Interseptor Navigasi Smooth-Scroll
    const navigationLinks = document.querySelectorAll('[data-target]');
    const navbar = document.querySelector('.navbar');
    
    navigationLinks.forEach(element => {
        element.addEventListener('click', () => { executeCustomScroll(element); });
        element.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { executeCustomScroll(element); }
        });
    });

    function executeCustomScroll(triggerElement) {
        const targetId = triggerElement.getAttribute('data-target');
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
            const navbarHeight = navbar ? navbar.offsetHeight : 0;
            const targetPosition = targetSection.offsetTop - navbarHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }
});