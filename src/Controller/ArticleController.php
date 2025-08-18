<?php

namespace App\Controller;

use App\Service\CitationGenerator;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class ArticleController extends AbstractController
{
    #[Route('/article/show', name: 'app_article_show')]
    public function show(CitationGenerator $citationGenerator): Response
    {

        $articleData = [
            'id' => 'icyer2025',
            'type' => 'article-journal',
            'title' => 'THOMAS HOBBES VE JOHN LOCKE DÜŞÜNCESİNDE EGEMENLİĞİN ORTAYA ÇIKIŞI VE NİTELİĞİ',
            'author' => [
                ['family' => 'İçyer', 'given' => 'Mehmet']
            ],
            'issued' => [
                'date-parts' => [[2025, 6, 1]]
            ],
            'container-title' => 'Ekonomi Yönetim Politika',
            'volume' => '3',
            'issue' => '1',
            'page' => '1-15'
        ];

        // Servisi kullanarak tüm atıfları al
        $citations = $citationGenerator->generateCitations($articleData);

        return $this->render('article/index.html.twig', [
            'citations' => $citations,
        ]);
    }
}
