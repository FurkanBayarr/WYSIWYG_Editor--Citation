<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class TextAreaController extends AbstractController
{
    #[Route('/area', name: 'app_text_area')]
    public function index(): Response
    {
        return $this->render('text_area/index.html.twig', [
            'controller_name' => 'TextAreaController',
        ]);
    }
}
