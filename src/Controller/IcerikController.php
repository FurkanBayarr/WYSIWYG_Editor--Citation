<?php

namespace App\Controller;

use App\Entity\Icerik;
use App\Form\IcerikType;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class IcerikController extends AbstractController
{
    #[Route('/icerik/yeni', name: 'app_icerik_new',methods: ['GET','POST'])]
    public function new(Request $request, EntityManagerInterface $entityManager): Response
    {
        $icerik = new Icerik();
        $form = $this->createForm(IcerikType::class, $icerik);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $entityManager->persist($icerik);
            //dd($icerik); // Bu satırı kaldırabilirsiniz, sadece içeriği görmek için ekledim
            $entityManager->flush();

            $this->addFlash('success', 'İçerik başarıyla kaydedildi!');

            return $this->redirectToRoute('app_icerik_show', ['id' => $icerik->getId()]);
        }

        return $this->render('icerik/index.html.twig', [ // twig dosya adını güncelledim
            'form' => $form->createView(),
        ]);
    }
    // === YENİ METOT ===
    #[Route('/icerik/{id}', name: 'app_icerik_show', requirements: ['id' => '\d+'])]
    public function show(Icerik $icerik): Response
    {
        // Symfony'nin "ParamConverter" özelliği sayesinde,
        // Route'daki {id} ile eşleşen Icerik nesnesini otomatik olarak bulur ve
        // fonksiyona parametre olarak verir.
        // Eğer o ID'ye sahip bir içerik yoksa, otomatik olarak 404 "Sayfa Bulunamadı" hatası verir.

        return $this->render('icerik/show.html.twig', [
            'icerik' => $icerik,
        ]);
    }
}
