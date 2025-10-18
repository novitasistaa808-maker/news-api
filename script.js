$(document).ready(function () {
    // API Key NewsAPI Anda
    const apiKey = "0dad7a41b7e7486a8369ccaf43a579c6"; 
    const newsContainer = $("#news-container");
    const judulKategori = $("#judulKategori");

    // Fungsi untuk membuat dan menampilkan card berita
    function createNewsCard(article) {
        const img = article.urlToImage 
            ? article.urlToImage 
            : "https://via.placeholder.com/400x250?text=Tidak+Ada+Gambar";
        
        return `
            <div class="col-md-4 mb-4">
                <div class="card h-100 shadow-sm">
                    <img src="${img}" class="card-img-top" alt="${article.title}">
                    <div class="card-body">
                        <h5 class="card-title">${article.title}</h5>
                        <p class="card-text">${
                            article.description 
                                ? article.description.substring(0, 100) + "..." 
                                : "Tidak ada deskripsi."
                        }</p>
                        <a href="${article.url}" target="_blank" class="btn btn-primary">Baca Selengkapnya</a>
                    </div>
                </div>
            </div>`;
    }

    // Fungsi utama untuk memuat berita
    function loadNews(category = 'general') {
        // 1. Tampilkan judul dan pesan loading
        judulKategori.text(category === 'general' ? 'Berita Terbaru' : category.charAt(0).toUpperCase() + category.slice(1));
        newsContainer.html('<p class="text-center text-secondary" id="loading-text">Memuat berita...</p>');
        
        // Endpoint NewsAPI tanpa proxy
        const url = `https://newsapi.org/v2/top-headlines?country=us&category=${category}&apiKey=${apiKey}`;

        console.log("Request URL:", url);

        $.ajax({
            url: url,
            method: "GET",
            dataType: "json", 
            
            success: function (data) {

                console.log
                // 2. Jika sukses, hapus loading
                newsContainer.empty(); 
                
                // Pengecekan jika API mengembalikan status error (misal: API Key limit)
                if (data.status === "error") {
                    console.error("NewsAPI Error Response:", data);
                    newsContainer.html(`<div class="alert alert-danger text-center" role="alert">
                        <strong>Gagal memuat berita!</strong><br>
                        Error NewsAPI: ${data.message}
                        </div>`);
                    return;
                }

                // 3. Render berita
                if (data.articles && data.articles.length > 0) {
                    data.articles.forEach(article => {
                        newsContainer.append(createNewsCard(article));
                    });
                } else {
                    newsContainer.html('<p class="text-center">Tidak ada berita ditemukan untuk kategori ini.</p>');
                }
            },
            
            error: function (xhr, status, error) {
                // 4. Jika gagal total (biasanya karena CORS), tampilkan pesan error yang meminta pengguna mengaktifkan ekstensi
                console.error("Error AJAX:", status, error, xhr.responseText);
                
                newsContainer.html(`
                    <div class="alert alert-danger text-center" role="alert">
                        <strong>Gagal memuat berita!</strong>
                        <p>Status HTTP: ${xhr.status} (${error})</p>
                        <p class="mt-2 mb-0"><strong>Solusi:</strong> 1. Pastikan Anda sudah menginstal dan mengaktifkan ekstensi **Allow CORS**. 2. Lakukan Hard Refresh (Ctrl+Shift+R).</p>
                    </div>
                `);
            }
        });
    }

    // Panggil berita umum saat halaman dimuat
    loadNews('general');

    // Tambahkan event listener untuk menu navigasi
    $(".category").on('click', function(e) {
        e.preventDefault();
        const category = $(this).data('category');
        loadNews(category);
        $('.nav-item .nav-link').removeClass('active');
        $(this).addClass('active');
    });

    // Atur link 'Umum' menjadi aktif secara default
    $('.nav-item a[data-category="general"]').addClass('active');
});