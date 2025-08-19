// Custom Upload Adapter - Base64 için
class Base64UploadAdapter {
    constructor(loader) {
        this.loader = loader;
    }

    upload() {
        return this.loader.file
            .then(file => new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = function() {
                    resolve({
                        default: reader.result
                    });
                };

                reader.onerror = function() {
                    reject('Dosya okunamadı!');
                };

                reader.readAsDataURL(file);
            }));
    }

    abort() {
        // Upload iptal etme işlemi
    }
}

// Plugin Factory
function Base64UploadAdapterPlugin(editor) {
    editor.plugins.get('FileRepository').createUploadAdapter = (loader) => {
        return new Base64UploadAdapter(loader);
    };
}

// Status mesajı gösterme fonksiyonu
function showStatus(message, type = 'success') {
    const statusDiv = document.getElementById('status-message');
    statusDiv.className = type === 'success' ? 'success-msg' : 'error-msg';
    statusDiv.innerHTML = message;

    setTimeout(() => {
        statusDiv.innerHTML = '';
        statusDiv.className = '';
    }, 5000);
}

// CKEditor başlatma
ClassicEditor
    .create(document.querySelector('#editor'), {
        // Eklentiler
        extraPlugins: [Base64UploadAdapterPlugin],

        // Araç çubuğu
        toolbar: {
            items: [
                'heading', '|',
                'bold', 'italic', 'underline', '|',
                'link', '|',
                'bulletedList', 'numberedList', '|',
                'imageUpload', 'imageInsert', '|',
                'undo', 'redo'
            ]
        },

        // Resim yapılandırması
        image: {
            toolbar: [
                'imageTextAlternative', '|',
                'imageStyle:inline',
                'imageStyle:wrapText',
                'imageStyle:breakText', '|',
                'resizeImage'
            ],
            styles: [
                'full',
                'alignLeft',
                'alignRight',
                'alignCenter'
            ],
            resizeOptions: [
                {
                    name: 'resizeImage:original',
                    label: 'Original',
                    value: null
                },
                {
                    name: 'resizeImage:50',
                    label: '50%',
                    value: '50'
                },
                {
                    name: 'resizeImage:75',
                    label: '75%',
                    value: '75'
                }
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
        console.log('Editor başarıyla başlatıldı:', editor);
        showStatus('✅ CKEditor başarıyla yüklendi! Resim yükleme hazır.', 'success');

        // Canlı önizleme
        editor.model.document.on('change:data', () => {
            try {
                const editorData = editor.getData();

                // DOMPurify ile temizleme - resim etiketlerine izin ver
                const cleanHtml = DOMPurify.sanitize(editorData, {
                    ADD_TAGS: ['img', 'figure', 'figcaption'],
                    ADD_ATTR: ['alt', 'src', 'width', 'height', 'class', 'style', 'data-*'],
                    ALLOW_DATA_ATTR: true
                });

                document.getElementById('preview').innerHTML = cleanHtml;
            } catch (error) {
                console.error('Önizleme hatası:', error);
                showStatus('⚠️ Önizleme güncellenirken hata oluştu.', 'error');
            }
        });

        // Resim yükleme başarı/hata olayları
        editor.plugins.get('FileRepository').on('uploadTotal', (evt, data) => {
            console.log('Upload başladı:', data);
        });

        editor.plugins.get('FileRepository').on('uploaded', (evt, data) => {
            console.log('Upload tamamlandı:', data);
            showStatus('✅ Resim başarıyla yüklendi!', 'success');
        });

        editor.plugins.get('FileRepository').on('uploadCompleted', (evt, data) => {
            console.log('Tüm uploadlar tamamlandı:', data);
        });

        // Hata yakalama
        editor.plugins.get('FileRepository').on('error', (evt, data) => {
            console.error('Upload hatası:', data);
            showStatus('❌ Resim yüklenirken hata oluştu: ' + data.message, 'error');
        });

        // Editor hazır olduğunda test
        editor.editing.view.document.on('ready', () => {
            console.log('Editor view hazır');
        });

    })
    .catch(error => {
        console.error('Editor başlatma hatası:', error);
        showStatus('❌ Editor başlatılamadı: ' + error.message, 'error');
    });
