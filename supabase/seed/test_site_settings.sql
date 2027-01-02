insert into test.site_settings (
  id, hero_eyebrow, hero_available, promo_enabled, promo_eyebrow, promo_title_before, promo_title_highlight, promo_title_after,
  promo_lead, promo_cta, promo_delay_ms, promo_claim_label, promo_claim_note, promo_subject_tag
) values (
  1,
  'K dispozici pro nové projekty',
  true,
  false,
  'Prvních 5 zájemců',
  'Dalších',
  '10 %',
  'k ceně, ve které už sleva je.',
  'Napiš mi přes formulář a slevu ti uplatním. Platí pro prvních pět zájemců.',
  'Uplatnit slevu',
  3000,
  'Sleva 10 % pro prvních 5 zájemců',
  'Slevu máte uplatněnou, připomenu ji v nabídce.',
  'sleva 10 %'
);