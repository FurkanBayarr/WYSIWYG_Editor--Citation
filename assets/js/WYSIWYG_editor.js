// assets/app.js

// Custom Upload Adapter - Base64 için
// Bu yardımcı class ve fonksiyonlar dosyanın en üstünde tanımlanır ve değişmez.
class Base64UploadAdapter {
    constructor(loader) {
        this.loader = loader;
    }

    upload() {
        return this.loader.file
            .then(file => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = function() { resolve({ default: reader.result }); };
                reader.onerror = function() { reject('Dosya okunamadı!'); };
                reader.readAsDataURL(file);
            }));
    }

    abort() { /* Upload iptal etme işlemi */ }
}

function Base64UploadAdapterPlugin(editor) {
    editor.plugins.get('FileRepository').createUploadAdapter = (loader) => {
        return new Base64UploadAdapter(loader);
    };
}

// Status mesajı gösterme fonksiyonu
function showStatus(message, type = 'success') {
    const statusDiv = document.getElementById('status-message');
    if (!statusDiv) return;
    statusDiv.className = type === 'success' ? 'success-msg' : 'error-msg';
    statusDiv.innerHTML = message;
    setTimeout(() => {
        statusDiv.innerHTML = '';
        statusDiv.className = '';
    }, 5000);
}


// Editör ve formla ilgili tüm kodları bu ana fonksiyona taşıyoruz
const initializeEditorPage = () => {
    const editorElement = document.querySelector('#editor');

    // Eğer sayfada #editor elementi yoksa, hiçbir şey yapma.
    if (!editorElement) {
        return;
    }

    // Turbo ile geri dönüldüğünde hatayı önlemek için, eğer element üzerinde
    // zaten bir CKEditor varsa, yenisini oluşturmadan önce eskisini yok et.
    if (editorElement.ckeditorInstance) {
        editorElement.ckeditorInstance.destroy().catch(error => {
            console.error("Mevcut editör yok edilirken hata oluştu:", error);
        });
        editorElement.ckeditorInstance = null;
    }

    // CKEditor başlatma
    ClassicEditor
        .create(editorElement, {
            // Eklentiler
            extraPlugins: [Base64UploadAdapterPlugin],

            // Araç çubuğu
            toolbar: {
                items: [ 'heading', '|', 'bold', 'italic', 'underline', '|', 'link', '|', 'bulletedList', 'numberedList', '|', 'imageUpload', 'imageInsert', '|', 'undo', 'redo' ]
            },

            // Resim yapılandırması
            image: {
                toolbar: [ 'imageTextAlternative', '|', 'imageStyle:inline', 'imageStyle:wrapText', 'imageStyle:breakText', '|', 'resizeImage' ],
                styles: [ 'full', 'alignLeft', 'alignRight', 'alignCenter' ],
                resizeOptions: [
                    { name: 'resizeImage:original', label: 'Original', value: null },
                    { name: 'resizeImage:50', label: '50%', value: '50' },
                    { name: 'resizeImage:75', label: '75%', value: '75' }
                ]
            },

            // Heading yapılandırması
            heading: {
                options: [
                    { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
                    { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
                    { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
                    { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' }
                ]
            }
        })
        .then(editor => {
            // Editör nesnesini daha sonra erişebilmek için doğrudan DOM elementine kaydediyoruz.
            editorElement.ckeditorInstance = editor;

            console.log('Editor başarıyla başlatıldı:', editor);
            showStatus('✅ CKEditor başarıyla yüklendi! Resim yükleme hazır.', 'success');

            // Olay dinleyicileriniz...
            editor.plugins.get('FileRepository').on('uploaded', () => showStatus('✅ Resim başarıyla yüklendi!', 'success'));
            editor.plugins.get('FileRepository').on('error', (evt, data) => showStatus('❌ Resim yüklenirken hata oluştu: ' + data.message, 'error'));

        })
        .catch(error => {
            console.error('Editor başlatma hatası:', error);
            showStatus('❌ Editor başlatılamadı: ' + error.message, 'error');
        });

    // Form gönderme olayını yakalama
    const form = document.getElementById('icerik-form');
    if (form) {
        const handleFormSubmit = function(event) {
            // Editör nesnesini DOM elementinden al
            const editorInstance = editorElement.ckeditorInstance;
            if (editorInstance) {
                // 1. CKEditor'den ham HTML verisini al
                const rawHtml = editorInstance.getData();

                // 2. DOMPurify ile HTML'i temizle
                const cleanHtml = DOMPurify.sanitize(rawHtml, {
                    USE_PROFILES: { html: true }, // Standart HTML etiketlerine ve özelliklerine izin ver
                    ALLOW_DATA_URIS: true      // 'data:image/...' gibi Base64 resim kaynaklarına izin ver
                });

                console.log("Temizlenmiş HTML sunucuya gönderiliyor.");

                const hiddenInput = document.getElementById('icerik_govde');
                if (hiddenInput) {
                    // 3. Gizli alana ham veriyi değil, TEMİZLENMİŞ veriyi ata
                    hiddenInput.value = cleanHtml;
                } else {
                    event.preventDefault();
                }
            } else {
                event.preventDefault();
            }
        };

        // Formun 'submit' olayını sadece bir kere dinlemesi için kontrol
        if (!form.dataset.submitListenerAttached) {
            form.addEventListener('submit', handleFormSubmit);
            form.dataset.submitListenerAttached = 'true';
        }
    }
};

// Ana fonksiyonumuzu 'turbo:load' olayına bağlıyoruz
// Bu satır, sayfa her yüklendiğinde (tam yükleme veya Turbo ile) initializeEditorPage fonksiyonunu çalıştırır.
document.addEventListener('turbo:load', initializeEditorPage);
