// assets/app.js

// Custom Upload Adapter for Base64
// These helper classes and functions are defined at the top of the file and do not change.
class Base64UploadAdapter {
    constructor(loader) {
        this.loader = loader;
    }

    upload() {
        return this.loader.file
            .then(file => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = function() { resolve({ default: reader.result }); };
                reader.onerror = function() { reject('Could not read the file!'); };
                reader.readAsDataURL(file);
            }));
    }

    abort() { /* Abort the upload process */ }
}

function Base64UploadAdapterPlugin(editor) {
    editor.plugins.get('FileRepository').createUploadAdapter = (loader) => {
        return new Base64UploadAdapter(loader);
    };
}

// Function to show a status message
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


// We are moving all code related to the editor and form into this main function
const initializeEditorPage = () => {
    const editorElement = document.querySelector('#editor');

    // If the #editor element doesn't exist on the page, do nothing.
    if (!editorElement) {
        return;
    }

    // To prevent errors when navigating back with Turbo, if an editor instance
    // already exists on the element, destroy the old one before creating a new one.
    if (editorElement.ckeditorInstance) {
        editorElement.ckeditorInstance.destroy().catch(error => {
            console.error("Error occurred while destroying the existing editor:", error);
        });
        editorElement.ckeditorInstance = null;
    }

    // Initialize CKEditor
    ClassicEditor
        .create(editorElement, {
            // Plugins
            extraPlugins: [Base64UploadAdapterPlugin],

            // Toolbar
            toolbar: {
                items: [ 'heading', '|', 'bold', 'italic', '|', 'link', '|', 'bulletedList', 'numberedList', '|', 'imageUpload', '|', 'undo', 'redo' ]
            },

            // Image configuration
            image: {
                toolbar: [ 'imageTextAlternative', '|', 'imageStyle:inline', 'imageStyle:wrapText', 'imageStyle:breakText'],

            },

            // Heading configuration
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
            // We save the editor object directly to the DOM element for later access.
            editorElement.ckeditorInstance = editor;

            console.log('Editor successfully initialized:', editor);
            showStatus('✅ CKEditor successfully loaded! Image upload is ready.', 'success');

            // Your event listeners...
            editor.plugins.get('FileRepository').on('uploaded', () => showStatus('✅ Image successfully uploaded!', 'success'));
            editor.plugins.get('FileRepository').on('error', (evt, data) => showStatus('❌ Error during image upload: ' + data.message, 'error'));

        })
        .catch(error => {
            console.error('Editor initialization error:', error);
            showStatus('❌ Could not initialize editor: ' + error.message, 'error');
        });

    // Capture the form submission event
    const form = document.getElementById('icerik-form');
    if (form) {
        const handleFormSubmit = function(event) {
            // Get the editor instance from the DOM element
            const editorInstance = editorElement.ckeditorInstance;
            if (editorInstance) {
                // 1. Get the raw HTML data from CKEditor
                const rawHtml = editorInstance.getData();

                // 2. Sanitize the HTML with DOMPurify
                const cleanHtml = DOMPurify.sanitize(rawHtml, {
                    USE_PROFILES: { html: true }, // Allow standard HTML tags and attributes
                    ALLOW_DATA_URIS: true      // Allow Base64 image sources like 'data:image/...'
                });

                console.log("Sending sanitized HTML to the server.");

                const hiddenInput = document.getElementById('icerik_govde');
                if (hiddenInput) {
                    // 3. Assign the SANITIZED data, not the raw data, to the hidden field
                    hiddenInput.value = cleanHtml;
                } else {
                    event.preventDefault();
                }
            } else {
                event.preventDefault();
            }
        };

        // Check to ensure the form's 'submit' event listener is attached only once
        if (!form.dataset.submitListenerAttached) {
            form.addEventListener('submit', handleFormSubmit);
            form.dataset.submitListenerAttached = 'true';
        }
    }
};

// We are attaching our main function to the 'turbo:load' event
// This line runs the initializeEditorPage function every time the page loads (full load or via Turbo).
document.addEventListener('turbo:load', initializeEditorPage);
