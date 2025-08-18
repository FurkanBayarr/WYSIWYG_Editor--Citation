ClassicEditor
    .create(document.querySelector('#editor'), {
        // Araç çubuğu özelleştirmesi
        toolbar: [
            'heading', '|',
            'bold', 'italic', 'link', '|',
            'bulletedList', 'numberedList', 'blockQuote', '|',
            'undo', 'redo'
        ]
    })
    .then(editor => {
        // Canlı önizleme
        editor.model.document.on('change:data', () => {
            const dirtyHtml = editor.getData();
            const cleanHtml = DOMPurify.sanitize(dirtyHtml);
            document.getElementById('preview').innerHTML = cleanHtml;
        });
    })
    .catch(error => {
        console.error(error);
    });
