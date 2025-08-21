<?php

namespace App\Controller;

use App\Entity\Icerik;
use App\Form\IcerikType;
use Doctrine\ORM\EntityManagerInterface;
use HTMLPurifier; // Modern ve doğru 'use' ifadesi
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class IcerikController extends AbstractController
{
    private $purifier;


    public function __construct(HTMLPurifier $defaultPurifier)
    {
        $this->purifier = $defaultPurifier;
    }

    #[Route('/icerik/yeni', name: 'app_icerik_new', methods: ['GET', 'POST'])]
    public function new(Request $request, EntityManagerInterface $entityManager): Response
    {
        $icerik = new Icerik();
        $form = $this->createForm(IcerikType::class, $icerik);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {


            $dirtyHtml = $icerik->getGovde();
            $cleanHtml = $this->purifier->purify($dirtyHtml); // Yeni yapılandırmamızla temizleyecek
            $icerik->setGovde($cleanHtml);

            $entityManager->persist($icerik);
            $entityManager->flush();

            $this->addFlash('success', 'İçerik başarıyla kaydedildi!');

            return $this->redirectToRoute('app_icerik_show', ['id' => $icerik->getId()]);
        }

        return $this->render('icerik/index.html.twig', [
            'form' => $form->createView(), // .createView() kullanmak en iyi pratiktir
        ]);
    }

    #[Route('/icerik/{id}', name: 'app_icerik_show', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(Icerik $icerik): Response
    {
        return $this->render('icerik/show.html.twig', [
            'icerik' => $icerik,

        ]);
    }
}
