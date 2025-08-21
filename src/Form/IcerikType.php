<?php

namespace App\Form;

use App\Entity\Icerik;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType; // HiddenType kullanıyoruz
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

class IcerikType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            // 'govde' alanımız artık görünmez bir input olacak.
            // CKEditor'den veriyi biz JS ile buraya aktaracağız.
            ->add('govde', HiddenType::class, [
                // Bu alanın HTML'de görünmemesi için label'a gerek yok
                'label' => false,
            ]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'data_class' => Icerik::class,
            // CSRF korumasını devre dışı bırakıyoruz
        ]);
    }
}
