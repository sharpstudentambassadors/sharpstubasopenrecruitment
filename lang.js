// The ID/EN button. Each pair is [English, Indonesian], exactly as the text appears on the page.
// When you change a sentence in the HTML or in signup.js, change it here too.
const PAIRS = [
  // Shared
  ["Open until 18 January 2027", "Pendaftaran sampai 18 Januari 2027"],
  ["Time left to apply", "Sisa waktu pendaftaran"],
  ["Applications are now closed", "Pendaftaran sudah ditutup"],
  ["Days", "Hari"], ["Hours", "Jam"], ["Minutes", "Menit"], ["Seconds", "Detik"],

  // index.html
  ["Open recruitment for SHARP AQUOS Student Ambassador 2027, for university students in D.I. Yogyakarta. Open until 18 January 2027.", "Open recruitment SHARP AQUOS Student Ambassador 2027 untuk mahasiswa di D.I. Yogyakarta. Pendaftaran sampai 18 Januari 2027."],
  ["Requirements", "Syarat"],
  ["Apply", "Daftar"],
  ["Apply now", "Daftar sekarang"],
  ["See the program", "Lihat programnya"],
  ["SHARP Student Ambassador 2027 is a collaboration between SHARP Indonesia and DWDG UGM for university students in D.I. Yogyakarta who want to grow, create, and make a real impact.", "SHARP Student Ambassador 2027 adalah program kolaborasi SHARP Indonesia dan DWDG UGM untuk mahasiswa di D.I. Yogyakarta yang mau bertumbuh, berkarya, dan memberikan dampak nyata."],
  ["Illustration of students with the words Calling all Students in Yogyakarta", "Ilustrasi mahasiswa dengan tulisan Calling all Students in Yogyakarta"],
  ["Through mentoring, creative content, and collaborative projects, you'll step out of your comfort zone, turn ideas into work, and connect with students from many backgrounds.", "Lewat mentoring, pembuatan konten kreatif, dan proyek kolaboratif, kamu diajak keluar dari zona nyaman, mengubah ide menjadi karya, dan membangun koneksi dengan mahasiswa dari berbagai latar belakang."],
  ["Build ties between SHARP and campus life.", "Menjalin hubungan SHARP dengan lingkungan kampus."],
  ["Make creative, innovative, and relevant content.", "Menghasilkan konten kreatif dan inovatif yang relevan."],
  ["Cubie, the polar bear mascot with a graduation cap, a red scarf, and a smartphone", "Cubie, maskot beruang kutub dengan topi wisuda, syal merah, dan smartphone"],
  ["Improve your communication, leadership, and collaboration skills.", "Meningkatkan skill komunikasi, leadership, dan kolaborasi."],
  ["Turn ideas into action that benefits others.", "Mewujudkan ide menjadi aksi yang bermanfaat bagi sekitar."],
  ["Learn, create, and make a real impact over four months, February to May 2027.", "Belajar, berkarya, dan memberikan dampak nyata selama empat bulan, Februari hingga Mei 2027."],
  ["February–March. Onboarding, personal branding & self-value, content creation, teamwork & leadership.", "Februari–Maret. Onboarding, personal branding & self-value, content creation, teamwork & leadership."],
  ["Create stories and content about student life, creativity, and technology.", "Membuat cerita dan konten tentang kehidupan mahasiswa, kreativitas, dan teknologi."],
  ["April. Develop an original idea into a project.", "April. Mengembangkan ide original menjadi proyek."],
  ["May. The collaborative main event, where student creativity meets a technology experience.", "Mei. Kegiatan puncak kolaboratif yang mempertemukan kreativitas mahasiswa dengan technology experience."],
  ["For every ambassador.", "Untuk setiap ambassador."],
  ["Explore ideas and grow your creativity with premium AI features.", "Eksplorasi ide dan kembangkan kreativitas dengan fitur AI premium."],
  ["Make engaging videos with premium editing features.", "Ciptakan video menarik dengan fitur editing premium."],
  ["Access to an AQUOS Sense 10 device and supporting resources.", "Akses perangkat AQUOS Sense 10 dan sumber daya pendukung."],
  ["Personal branding, content creation, and teamwork & leadership with experienced mentors.", "Personal branding, content creation, serta teamwork & leadership bersama mentor berpengalaman."],
  ["Community projects and a main event with SHARP.", "Proyek komunitas dan kegiatan puncak bersama SHARP."],
  ["Recognition for completing the program.", "Bentuk apresiasi setelah menyelesaikan program."],
  ["Communication skills, a networking platform, and a creative portfolio.", "Communication skill, networking platform, dan creative portfolio."],
  ["Until 18 January 2027", "Sampai 18 Januari 2027"],
  ["20–24 January 2027", "20–24 Januari 2027"],
  ["6 February 2027", "6 Februari 2027"],
  ["13 February 2027", "13 Februari 2027"],
  ["Stage 1: Application & CV", "Tahap 1: Application & CV"],
  ["Fill in the application form and submit your latest CV, covering your education, experience, skills, and motivation.", "Isi formulir pendaftaran dan kumpulkan CV terbaru yang memuat pendidikan, pengalaman, keterampilan, dan motivasimu."],
  ["Stage 2: Self-Interview", "Tahap 2: Self-Interview"],
  ["If you pass the application stage, you'll make UGC content as a self-interview. We assess storytelling, creativity, and content production.", "Kalau lolos seleksi berkas, kamu membuat konten UGC sebagai wawancara mandiri. Yang dinilai: storytelling, creativity, dan content production."],
  ["Who can", "Siapa yang bisa"],
  ["apply?", "mendaftar?"],
  ["Active D3/D4/S1 students from any major and semester, at a university in D.I. Yogyakarta, who will not graduate before July 2027.", "Mahasiswa aktif D3/D4/S1, semua jurusan dan semester, di perguruan tinggi D.I. Yogyakarta, dan belum akan lulus sampai Juli 2027."],
  ["Have an active social media account and are willing to keep it public during the program.", "Punya akun media sosial aktif dan bersedia menjadikannya publik selama program."],
  ["Interested in communication, creativity, technology, and/or student activities.", "Tertarik pada komunikasi, kreativitas, teknologi, dan/atau kegiatan mahasiswa."],
  ["Willing to take part in learning sessions, assignments, and collaboration projects.", "Bersedia mengikuti pembelajaran, penugasan, dan collaboration projects."],
  ["Ready to be professionally responsible and work in a team.", "Siap bertanggung jawab secara profesional dan bekerja sama dalam tim."],
  ["Willing to join the full 4-month program, February to May 2027.", "Bersedia mengikuti seluruh rangkaian selama 4 bulan, Februari hingga Mei 2027."],
  ["Commitment and responsibility", "Komitmen dan rasa tanggung jawab"],
  ["Good communication", "Komunikasi yang baik"],
  ["Creative storytelling skills", "Kemampuan storytelling yang kreatif"],
  ["A positive, enthusiastic attitude", "Sikap positif dan antusias"],
  ["Curiosity and eagerness to learn", "Rasa ingin tahu dan semangat belajar"],
  ["Confidence", "Percaya diri"],
  ["Do I need experience as a content creator?", "Harus punya pengalaman sebagai content creator?"],
  ["No. We mainly look at your creativity, willingness to learn, and potential to grow.", "Tidak. Kreativitas, kemauan untuk belajar, dan potensi pengembangan diri menjadi pertimbangan utama."],
  ["Is there a minimum number of followers?", "Ada batas minimum followers?"],
  ["No, but the account you register must be public.", "Tidak ada. Namun akun yang didaftarkan harus dapat diakses publik."],
  ["Can students from any major apply?", "Mahasiswa dari semua program studi boleh daftar?"],
  ["Yes. The program is open to all majors.", "Ya. Program ini tidak membatasi jurusan."],
  ["Are the activities online or in person?", "Kegiatannya daring atau luring?"],
  ["A mix of online and in person.", "Kombinasi daring dan luring."],
  ["Will I get a certificate or award?", "Ada sertifikat atau penghargaan?"],
  ["Yes. Participants who complete the program as required receive a certificate and have a chance to win awards.", "Ya. Peserta yang mengikuti rangkaian sesuai ketentuan mendapat sertifikat dan berkesempatan mendapat penghargaan."],
  ["Your journey starts with one step. Be part of a community that connects, creates, grows, and inspires with SHARP.", "Perjalananmu dimulai dari satu langkah. Jadilah bagian dari komunitas yang terhubung, berkarya, bertumbuh, dan menginspirasi bersama SHARP."],

  // signup.html
  ["Apply · SHARP AQUOS Student Ambassador 2027", "Daftar · SHARP AQUOS Student Ambassador 2027"],
  ["Application form for SHARP AQUOS Student Ambassador 2027. Open until 18 January 2027.", "Formulir pendaftaran SHARP AQUOS Student Ambassador 2027. Dibuka sampai 18 Januari 2027."],
  ["SHARP, SHARP AQUOS Student Ambassador, dwdg. Back to home", "SHARP, SHARP AQUOS Student Ambassador, dwdg. Kembali ke beranda"],
  ["About", "Tentang"], ["the program", "program"],
  ["Before you begin", "Sebelum mulai"],
  ["This form is the first stage of the selection process. Please read these guidelines before completing it:", "Formulir ini adalah tahap pertama seleksi. Baca panduan ini dulu sebelum mengisinya:"],
  ["You may answer in either", "Kamu boleh menjawab dalam"],
  ["English or Bahasa Indonesia", "bahasa Inggris atau bahasa Indonesia"],
  [". Your choice of language will not affect your assessment.", ". Pilihan bahasamu tidak memengaruhi penilaian."],
  ["Complete all required fields with accurate and honest information.", "Isi semua kolom wajib dengan informasi yang benar dan jujur."],
  ["Prepare your CV and portfolio before you begin.", "Siapkan CV dan portofoliomu sebelum mulai."],
  ["We recommend drafting your essay answers in a separate document before pasting them into this form.", "Sebaiknya tulis dulu jawaban esaimu di dokumen terpisah, lalu tempel ke formulir ini."],
  ["Dear Applicant,", "Halo, calon ambassador,"],
  ["Greetings from the SHARP Student Ambassador team!", "Salam dari tim SHARP Student Ambassador!"],
  ["SHARP Student Ambassador is a collaborative program between", "SHARP Student Ambassador adalah program kolaborasi antara"],
  ["and", "dan"],
  [", designed for university students in Yogyakarta who are passionate about content creation. Through this program, ambassadors will help introduce SHARP smartphones to Gen Z while developing their personal branding, creativity, and leadership skills.", ", untuk mahasiswa di Yogyakarta yang suka membuat konten. Lewat program ini, para ambassador ikut mengenalkan smartphone SHARP ke Gen Z sambil mengembangkan personal branding, kreativitas, dan kemampuan leadership."],
  ["Selected ambassadors will take part in onboarding, a series of workshops, content creation, a community-based mini project, and our final event, AQUOSPHERE.", "Ambassador terpilih akan mengikuti onboarding, rangkaian workshop, pembuatan konten, mini project berbasis komunitas, dan acara puncak kami, AQUOSPHERE."],
  ["All information you provide will be kept confidential and used solely for selection purposes. Should you have any questions, please contact us via Instagram", "Semua informasi yang kamu berikan akan dijaga kerahasiaannya dan hanya dipakai untuk keperluan seleksi. Kalau ada pertanyaan, hubungi kami lewat Instagram"],
  ["Thank you for your interest. We look forward to getting to know you!", "Terima kasih atas minatmu. Kami tidak sabar untuk mengenalmu!"],
  ["Warm regards,", "Salam hangat,"],
  ["SHARP Student Ambassador Team", "Tim SHARP Student Ambassador"],
  ["All questions are required.", "Semua pertanyaan wajib diisi."],
  ["Personal Information", "Data Diri"],
  ["Full Name", "Nama Lengkap"],
  ["Email Address", "Alamat Email"],
  ["WhatsApp Number", "Nomor WhatsApp"],
  ["University", "Universitas"],
  ["Major", "Jurusan"],
  ["Year of Enrollment", "Tahun Masuk"],
  ["When do you expect to graduate?", "Kapan perkiraan kamu lulus?"],
  ["Choose one", "Pilih salah satu"],
  ["Before July 2027", "Sebelum Juli 2027"],
  ["July 2027 or later", "Juli 2027 atau setelahnya"],
  ["Current City or District of Residence", "Kota atau Kabupaten Domisili Saat Ini"],
  ["Instagram Username", "Username Instagram"],
  ["Please ensure your account is public.", "Pastikan akunmu publik."],
  ["CV and Portfolio", "CV dan Portofolio"],
  ["Please upload your latest Curriculum Vitae", "Unggah Curriculum Vitae terbarumu"],
  ["PDF, up to 5 MB", "PDF, maksimal 5 MB"],
  ["Please upload your portfolio or provide an accessible link, highlighting your content or creative work", "Unggah portofoliomu atau beri link yang bisa diakses, yang menampilkan konten atau karya kreatifmu"],
  ["PDF, JPG or PNG, up to 5 MB. Use a link for anything larger.", "PDF, JPG, atau PNG, maksimal 5 MB. Pakai link kalau lebih besar."],
  ["Portfolio link (if you are not uploading a file)", "Link portofolio (kalau tidak mengunggah file)"],
  ["Essay Questions", "Pertanyaan Esai"],
  ["Why do you want to become a SHARP Student Ambassador, and what do you hope to achieve in this role? What can you contribute to the program?", "Kenapa kamu ingin menjadi SHARP Student Ambassador, dan apa yang ingin kamu capai lewat peran ini? Apa yang bisa kamu kontribusikan untuk program ini?"],
  ["Describe your most meaningful experience in an organization, committee, or other activity. What was your role, what challenges did you face, and what results did you achieve?", "Ceritakan pengalamanmu yang paling bermakna di organisasi, kepanitiaan, atau kegiatan lain. Apa peranmu, tantangan apa yang kamu hadapi, dan hasil apa yang kamu capai?"],
  ["Imagine your friends associate SHARP with home electronics and show little interest in its smartphones. What strategy would you use to capture their interest? Explain your concrete steps.", "Bayangkan teman-temanmu mengenal SHARP sebagai merek elektronik rumah tangga dan kurang tertarik dengan smartphone-nya. Strategi apa yang akan kamu pakai untuk menarik minat mereka? Jelaskan langkah konkretmu."],
  ["Tell us about a time you had to collaborate or resolve a conflict within a team. How did you handle it, and what did you learn?", "Ceritakan pengalamanmu saat harus bekerja sama atau menyelesaikan konflik dalam tim. Bagaimana kamu menanganinya, dan apa yang kamu pelajari?"],
  ["What makes an ideal ambassador? What are your strengths and weaknesses, and how will you make the most of your role throughout the program?", "Seperti apa ambassador yang ideal? Apa kelebihan dan kekuranganmu, dan bagaimana kamu akan memaksimalkan peranmu selama program?"],
  ["Commitment", "Komitmen"],
  ["Are you available on all of these dates in 2027?", "Apakah kamu bisa hadir di semua tanggal ini di tahun 2027?"],
  ["Tick every date you can't make.", "Centang setiap tanggal yang kamu tidak bisa."],
  ["February", "Februari"], ["May", "Mei"], ["Saturday", "Sabtu"], ["Sunday", "Minggu"],
  ["13 February, can't make it", "13 Februari, tidak bisa hadir"],
  ["20 February, can't make it", "20 Februari, tidak bisa hadir"],
  ["21 February, can't make it", "21 Februari, tidak bisa hadir"],
  ["27 February, can't make it", "27 Februari, tidak bisa hadir"],
  ["3 April, can't make it", "3 April, tidak bisa hadir"],
  ["22 May, can't make it", "22 Mei, tidak bisa hadir"],
  ["Yes, all dates.", "Ya, semua tanggal."],
  ["No, with explanation", "Tidak, dengan penjelasan"],
  ["Why can't you make these dates?", "Kenapa kamu tidak bisa di tanggal itu?"],
  ["Upload proof that you have posted the twibbon.", "Unggah bukti bahwa kamu sudah memposting twibbon."],
  ["JPG, PNG or PDF, up to 5 MB", "JPG, PNG, atau PDF, maksimal 5 MB"],
  ["Upload proof that you have followed @sharp_ambassador, @dwdg_ugm, @sharpindonesia, and @atakribjogja", "Unggah bukti bahwa kamu sudah follow @sharp_ambassador, @dwdg_ugm, @sharpindonesia, dan @atakribjogja"],
  ["JPG, PNG or PDF, up to 4 files, 5 MB each", "JPG, PNG, atau PDF, maksimal 4 file, masing-masing 5 MB"],
  ["I confirm that the information provided is accurate and agree to its use for selection purposes.", "Saya menyatakan bahwa informasi yang saya berikan benar dan setuju informasi ini dipakai untuk keperluan seleksi."],
  ["Submit application", "Kirim pendaftaran"],

  // Messages from signup.js and Code.js
  ["Submitting…", "Mengirim…"],
  ["Applications are now closed. Thank you for your interest!", "Pendaftaran sudah ditutup. Terima kasih atas minatmu!"],
  ["This form isn't active yet. Follow @sharp_ambassador for updates.", "Formulir ini belum aktif. Follow @sharp_ambassador untuk info terbaru."],
  ["Please choose a file.", "Pilih file dulu."],
  ["Please upload a file or add a link below.", "Unggah file atau isi link di bawah."],
  ["Please choose up to 1 files.", "Pilih 1 file saja."],
  ["Please choose up to 4 files.", "Pilih maksimal 4 file."],
  ["This must be a PDF file.", "File harus berformat PDF."],
  ["This must be a PDF, JPG or PNG file.", "File harus berformat PDF, JPG, atau PNG."],
  ["Each file can be up to 5 MB.", "Ukuran tiap file maksimal 5 MB."],
  ["Please tick the dates you can't make.", "Centang tanggal yang kamu tidak bisa."],
  ["Please tick this to continue.", "Centang ini untuk melanjutkan."],
  ["Please choose an answer.", "Pilih salah satu jawaban."],
  ["Please answer this question.", "Pertanyaan ini wajib diisi."],
  ["This program is for students who will not graduate before July 2027.", "Program ini untuk mahasiswa yang belum akan lulus sebelum Juli 2027."],
  ["Enter a valid email, like name@email.com.", "Masukkan email yang benar, seperti nama@email.com."],
  ["Enter a valid number, like 081234567890.", "Masukkan nomor yang benar, seperti 081234567890."],
  ["Enter a year, like 2024.", "Masukkan tahun, seperti 2024."],
  ["Enter a full link, starting with https://.", "Masukkan link lengkap, diawali https://."],
  ["Your files add up to more than 25 MB. Please use smaller files, or a link for your portfolio.", "Total ukuran filemu lebih dari 25 MB. Pakai file yang lebih kecil, atau link untuk portofoliomu."],
  ["Sending your answers and files. This can take up to a minute or two, so please keep this page open.", "Jawaban dan filemu sedang dikirim. Ini bisa memakan waktu satu sampai dua menit, jadi jangan tutup halaman ini."],
  ["We've received your application! Please check your email regularly for the next stage.", "Pendaftaranmu sudah kami terima! Cek emailmu secara rutin untuk tahap berikutnya."],
  ["We couldn't confirm that your application arrived. Check your connection and submit again. If it then says your email has already been used, we have your application.", "Kami belum bisa memastikan pendaftaranmu sudah masuk. Cek koneksimu, lalu kirim lagi. Kalau muncul pesan bahwa emailmu sudah dipakai, berarti pendaftaranmu sudah kami terima."],
  ["Some answers are missing. Please check the form again.", "Ada jawaban yang belum diisi. Cek lagi formulirnya."],
  ["That email address is not valid.", "Alamat email itu tidak valid."],
  ["Please tick the confirmation box.", "Centang kotak pernyataannya dulu."],
  ["The portfolio link must start with https://.", "Link portofolio harus diawali https://."],
  ["This email address has already been used to apply.", "Alamat email ini sudah dipakai untuk mendaftar."],
];
const page = document.documentElement;
const words = { en: new Map(PAIRS.map(([en, id]) => [id, en])), id: new Map(PAIRS) };
const langButton = document.getElementById("lang");

// The text in the current language, or unchanged if it isn't in the list.
function tr(text) {
  return words[page.lang].get(text) || text;
}

function setLanguage(lang) {
  page.lang = lang;
  const nodes = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    const text = node.data.trim();
    if (text && tr(text) !== text) node.data = node.data.replace(text, () => tr(text));
  }
  for (const name of ["data-t", "aria-label", "alt", "content"]) {
    for (const el of document.querySelectorAll(`[${name}]`)) el.setAttribute(name, tr(el.getAttribute(name)));
  }
  langButton.setAttribute("aria-label", lang === "en" ? "Ganti ke bahasa Indonesia" : "Switch to English");
}

langButton.addEventListener("click", () => {
  const lang = page.lang === "en" ? "id" : "en";
  setLanguage(lang);
  try { localStorage.setItem("lang", lang); } catch {} // storage can be blocked
});

// Until someone presses the button, each page keeps the language it is written in.
let saved;
try { saved = localStorage.getItem("lang"); } catch {}
setLanguage(saved in words ? saved : page.lang);
