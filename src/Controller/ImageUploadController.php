<?php
// src/Controller/ImageUploadController.php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\String\Slugger\SluggerInterface;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\AssetMapper\AssetMapperInterface; // <-- Bu servisi ekleyin

class ImageUploadController extends AbstractController
{
    private AssetMapperInterface $assetMapper;
    private SluggerInterface $slugger;

    // Servisleri constructor injection ile alıyoruz
    public function __construct(AssetMapperInterface $assetMapper, SluggerInterface $slugger)
    {
        $this->assetMapper = $assetMapper;
        $this->slugger = $slugger;
    }

    #[Route('/api/image-upload', name: 'api_image_upload', methods: ['POST'])]
    public function upload(Request $request): JsonResponse
    {
        $file = $request->files->get('upload');

        if (!$file) {
            return new JsonResponse(['error' => ['message' => 'Yüklenecek dosya bulunamadı.']], 400);
        }

        $originalFilename = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $safeFilename = $this->slugger->slug($originalFilename);
        $newFilename = $safeFilename.'-'.uniqid().'.'.$file->guessExtension();

        $uploadsDirectory = $this->getParameter('uploads_directory');

        try {
            $file->move($uploadsDirectory, $newFilename);
        } catch (FileException $e) {
            return new JsonResponse(['error' => ['message' => 'Dosya yüklenirken bir hata oluştu: ' . $e->getMessage()]], 500);
        }

        // --- EN ÖNEMLİ DEĞİŞİKLİK BURADA ---
        // Dosyanın AssetMapper için "mantıksal yolunu" (logical path) oluşturuyoruz.
        // Bu, `assets` klasöründen sonraki yoldur.
        $logicalPath = 'images/uploaded_image/' . $newFilename;

        // AssetMapper servisinden bu dosyanın public URL'sini istiyoruz.
        $publicUrl = $this->assetMapper->getPublicPath($logicalPath);

        // Eğer public URL bulunamazsa (bir sorun varsa) hata döndür.
        if (null === $publicUrl) {
            return new JsonResponse(['error' => ['message' => 'Yüklenen dosya için public URL oluşturulamadı.']], 500);
        }

        // CKEditor'a AssetMapper'ın oluşturduğu URL'yi gönderiyoruz.
        return new JsonResponse([
            'url' => $publicUrl
        ]);
    }
}
