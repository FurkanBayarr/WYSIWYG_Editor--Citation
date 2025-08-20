<?php

namespace App\Entity;
// ...
use App\Repository\IcerikRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: IcerikRepository::class)]
class Icerik
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(type: Types::TEXT,nullable: false )]
    #[Assert\NotBlank(message: 'İçerik alanı boş bırakılamaz.')]
    private ?string $govde = null;

    public function getGovde(): ?string
    {
        return $this->govde;
    }

    public function setGovde(?string $govde): void
    {
        $this->govde = $govde;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(?int $id): void
    {
        $this->id = $id;
    }

}
