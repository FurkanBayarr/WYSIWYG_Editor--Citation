ClassicEditor
    .create(document.querySelector('#editor'), {
        // Burası anahtar kısım: Araç çubuğunu özelleştiriyoruz.
        // Resim yükleme ('uploadImage') butonunu bu listeye dahil etmedik.
        toolbar: [
            'heading', '|',
            'bold', 'italic', 'link', '|',
            'bulletedList', 'numberedList', 'blockQuote', '|',
            //'outdent', 'indent', '|',
            'undo', 'redo'
        ]
    })
    .then(editor => {
        // Canlı önizleme için mevcut kodunuz
        editor.model.document.on('change:data', () => {
            // Önce editörden gelen "kirli" HTML'i al
            const dirtyHtml = editor.getData();

            const cleanHtml = DOMPurify.sanitize(dirtyHtml);

            document.getElementById('preview').innerHTML = cleanHtml;
        });
    })
    .catch(error => {
        console.error(error);
    });
