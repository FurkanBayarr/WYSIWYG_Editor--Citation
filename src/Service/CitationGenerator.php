<?php

namespace App\Service;

use Seboettg\CiteProc\CiteProc;
use Symfony\Component\HttpKernel\KernelInterface;

class CitationGenerator
{
    private string $stylesPath;

    public function __construct(KernelInterface $kernel)
    {
        $this->stylesPath = $kernel->getProjectDir() . '/config/citations/styles/';
    }

    public function generateCitations(array $data): array
    {

        $styles = [
            'APA' => 'apa-tr',
            'AMA' => 'american-medical-association',
            'Chicago' => 'chicago-author-date',
            'IEEE' => 'ieee',
            'ISNAD' => 'isnad',
            'MLA' => 'modern-language-association',
            'Vancouver' => 'vancouver'
        ];

        $citations = [];
        $dom = new \DOMDocument();

        foreach ($styles as $name => $cslFile) {
            $stylePath = $this->stylesPath . $cslFile . '.csl';
            if (!file_exists($stylePath)) {
                $citations[$name] = 'Stil dosyası bulunamadı: ' . $cslFile;
                continue;
            }

            $cslFileContent = file_get_contents($stylePath);

            if (@$dom->loadXML($cslFileContent) === false) {
                $citations[$name] = "HATA: '$cslFile.csl' geçerli XML değil.";
                continue;
            }

            try {
                $citeProc = new CiteProc($cslFileContent,'tr-TR');

                $jsonData = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                $processedData = json_decode($jsonData);


                $rawCitation = $citeProc->render([$processedData], 'bibliography');

                $cleanedCitation = strip_tags($rawCitation, '<i>');

                $citations[$name] = $cleanedCitation;


            } catch (\Throwable $e) {
                $citations[$name] = "Kütüphane Hatası (" . get_class($e) . "): " . $e->getMessage();
            }
        }

        return $citations;
    }
}
