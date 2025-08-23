                                                      WYSIWYG Editor
We include our editor with <script src="https://cdnjs.cloudflare.com/ajax/libs/ckeditor5/39.0.2/ckeditor.min.js"></script>, and the code that runs this editor is located in assets/js/WYSIWYG_editor.js. The CSS can also be easily found within assets/styles. Since we are using Assetmapper, it's important to remember to perform the necessary import in app.js.

In importmap.php, the necessary dependencies are indicated with the comment //NECESSARY.

Thanks to <script src="https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.0.5/purify.min.js"></script>, frontend security is ensured by applying a DOMPurify process on the JavaScript side. The code that runs this script is located in assets/js/WYSIWYG_editor.js.

On the backend,with composer require exercise/htmlpurifier-bundle install dependencies . server-side security is provided by using HTMLPurifier within IcerikController.php. The config/packages/exercise_html_purifier configuration must be used.

                                                      Citation
We can use the necessary library for citations with composer require seboettg/citeproc-php. Citations can be added or removed via Service/CitationGenerator.php. Data to which the citation process will be applied can be entered through the ArticleController.

You can find the .csl files containing the citation rules in the config/citations/styles directory. These files have been downloaded from zotero.com.
