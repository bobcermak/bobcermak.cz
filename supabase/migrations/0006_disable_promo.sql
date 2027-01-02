update site_settings set promo_enabled = false where id = 1;

alter table site_settings alter column promo_enabled set default false;