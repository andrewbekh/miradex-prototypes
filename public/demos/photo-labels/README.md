# Фото товара: метки на одной линии

На главном фото товара метка «Отстъпка 15%» и стрелки стоят на `2 × --padding` от края (32 px), а до 991 px на `0.5 × --padding` (8 px). Наклейка покрытия внизу («Двулицев», `.main-product__labels_bott`) всегда стоит на 32 px слева и 36 px снизу. На телефоне она отъезжает от метки и стрелок, кажется, что отвалилась. На miradex.bg так же.

## Что поправить

```css
.main-product__images .slider-wrapper > .sticker-bottom{left:calc(2*var(--padding));bottom:calc(2*var(--padding))}
@media (max-width:991px){.main-product__images .slider-wrapper > .sticker-bottom{left:calc(.5*var(--padding));bottom:calc(.5*var(--padding))}}
```

На телефоне наклейка встаёт на 8 px, как метка и стрелки. На компьютере на 32 px, как сейчас слева; снизу 32 вместо 36, на одной линии со стрелками.
