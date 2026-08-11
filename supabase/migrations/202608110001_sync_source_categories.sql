-- Keep the finding category dropdown aligned with the approved SISOBER source workbook.
insert into public.categories(name,short_name,category_group,default_evidence_requirement) values
('Kondisi tyre / ban (aus, gundul, dll)','Tyre','TYRE_MANAGEMENT','REQUIRED'),
('Wheelchock / ganjal roda','Wheelchock','SAFETY_DEVICE','REQUIRED'),
('Alarm mundur','Alarm Mundur','ELECTRICAL_CASE','REQUIRED'),
('APAR','APAR','SAFETY_DEVICE','REQUIRED'),
('Safety cone','Safety Cone','SAFETY_DEVICE','REQUIRED'),
('Fungsi lampu rem unit','Lampu Rem','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu utama unit','Lampu Utama','ELECTRICAL_CASE','REQUIRED'),
('Indikator baut roda / nut indicator (patah, kurang, dll)','Nut Indicator','SAFETY_DEVICE','REQUIRED'),
('Box isolasi / LOTO','LOTO','SAFETY_DEVICE','REQUIRED'),
('Masa berlaku brake test unit','Brake Test','LEGAL_PROCEDURE','REQUIRED'),
('Kotak P3K','P3K','SAFETY_DEVICE','REQUIRED'),
('Fungsi lampu mundur unit','Lampu Mundur','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu kabut / fog lamp','Fog Lamp','ELECTRICAL_CASE','REQUIRED'),
('Kesesuaian P2H (dilakukan & ada pengesahan pengawas)','P2H','LEGAL_PROCEDURE','REQUIRED'),
('Masa berlaku commissioning unit','Commissioning','LEGAL_PROCEDURE','REQUIRED'),
('Fungsi sabuk keselamatan','Sabuk Keselamatan','SAFETY_DEVICE','REQUIRED'),
('Kondisi fuel tank','Fuel Tank','OTHER','REQUIRED'),
('Fungsi lampu sein / penanda belok','Lampu Sein','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu rotary / strobe lamp','Strobe Lamp','ELECTRICAL_CASE','REQUIRED')
on conflict(name) do update set
  short_name=excluded.short_name,
  category_group=excluded.category_group,
  default_evidence_requirement='REQUIRED',
  active=true;

update public.categories
set active=false
where name not in (
  'Kondisi tyre / ban (aus, gundul, dll)','Wheelchock / ganjal roda','Alarm mundur','APAR','Safety cone',
  'Fungsi lampu rem unit','Fungsi lampu utama unit','Indikator baut roda / nut indicator (patah, kurang, dll)',
  'Box isolasi / LOTO','Masa berlaku brake test unit','Kotak P3K','Fungsi lampu mundur unit',
  'Fungsi lampu kabut / fog lamp','Kesesuaian P2H (dilakukan & ada pengesahan pengawas)',
  'Masa berlaku commissioning unit','Fungsi sabuk keselamatan','Kondisi fuel tank',
  'Fungsi lampu sein / penanda belok','Fungsi lampu rotary / strobe lamp'
);
