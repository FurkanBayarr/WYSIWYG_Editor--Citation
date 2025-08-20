<?php

namespace App\Controller;

use App\Entity\Icerik;
use App\Form\IcerikType;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class IcerikController extends AbstractController
{
    #[Route('/icerik', name: 'app_icerik')]
    public function index(Request $request, EntityManagerInterface $entityManager): Response
    {
        $icerik = new Icerik();
        $form = $this->createForm(IcerikType::class, $icerik);

        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            // Form gönderildiğinde işlem yapılacak
            $entityManager->persist($icerik);
            $entityManager->flush();

            // Başarı mesajı ekle
            $this->addFlash('success', 'İçerik başarıyla kaydedildi!');

            // Sayfayı yenile veya başka bir sayfaya yönlendir
            return $this->redirectToRoute('app_icerik');
        }

        return $this->render('editor/index.html.twig', [
            'controller_name' => 'IcerikController',
            'form' => $form->createView(),
        ]);
    }
}
