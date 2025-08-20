<?php

namespace App\Form;

use App\Entity\Icerik;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

class IcerikType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('govde', TextareaType::class, [
                'label' => 'İçeriğiniz',
                // Bu 'id' CKEditor'ı bağlamak için kullanılacak.
                'attr' => ['id' => 'editor']
            ])
            ->add('gonder', SubmitType::class, [
                'label' => 'Gönder'
            ])
        ;
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'data_class' => Icerik::class,
        ]);
    }
}
