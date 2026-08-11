-- Synchronize active finding categories with the approved SOURCE DROP DOWN CSV (2026-08-11).
insert into public.categories(name,short_name,category_group,default_evidence_requirement) values
('Aksesoris tambahan (gorden, holder HP)','Aksesoris','OTHER','REQUIRED'),
('APAR','APAR','SAFETY_DEVICE','REQUIRED'),
('Alarm mundur','Alarm Mundur','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu utama unit','Lampu Utama','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu kabut / fog lamp','Fog Lamp','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu sein / penanda belok','Lampu Sein','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu rotary / strobe lamp','Strobe Lamp','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu rem unit','Lampu Rem','ELECTRICAL_CASE','REQUIRED'),
('Fungsi lampu mundur unit','Lampu Mundur','ELECTRICAL_CASE','REQUIRED'),
('Kondisi fuel tank','Fuel Tank','OTHER','REQUIRED'),
('Box isolasi / LOTO','LOTO','SAFETY_DEVICE','REQUIRED'),
('Kondisi tyre / ban (aus, gundul, dll)','Tyre','TYRE_MANAGEMENT','REQUIRED'),
('Indikator baut roda / nut indicator (patah, kurang, dll)','Nut Indicator','SAFETY_DEVICE','REQUIRED'),
('Wheelchock / ganjal roda','Wheelchock','SAFETY_DEVICE','REQUIRED'),
('Safety cone','Safety Cone','SAFETY_DEVICE','REQUIRED'),
('Kesesuaian P2H (dilakukan & ada pengesahan pengawas)','P2H','LEGAL_PROCEDURE','REQUIRED'),
('Masa berlaku & kesesuaian SIMPER','SIMPER','LEGAL_PROCEDURE','REQUIRED'),
('Masa berlaku brake test unit','Brake Test','LEGAL_PROCEDURE','REQUIRED'),
('Masa berlaku commissioning unit','Commissioning','LEGAL_PROCEDURE','REQUIRED'),
('Kotak P3K','P3K','SAFETY_DEVICE','REQUIRED'),
('Fungsi sabuk keselamatan','Sabuk Keselamatan','SAFETY_DEVICE','REQUIRED'),
('Fungsi radio komunikasi','Radio Komunikasi','SAFETY_DEVICE','REQUIRED'),
('Fungsi kaca spion','Kaca Spion','SAFETY_DEVICE','REQUIRED'),
('Posisi fatigue camera (tidak tertutup & menghadap ke operator)','Fatigue Camera','SAFETY_DEVICE','REQUIRED'),
('Fungsi Wiper','Wiper','SAFETY_DEVICE','REQUIRED')
on conflict(name) do update set short_name=excluded.short_name,category_group=excluded.category_group,default_evidence_requirement='REQUIRED',active=true;

update public.categories set active=false where name not in (
'Aksesoris tambahan (gorden, holder HP)','APAR','Alarm mundur','Fungsi lampu utama unit','Fungsi lampu kabut / fog lamp',
'Fungsi lampu sein / penanda belok','Fungsi lampu rotary / strobe lamp','Fungsi lampu rem unit','Fungsi lampu mundur unit',
'Kondisi fuel tank','Box isolasi / LOTO','Kondisi tyre / ban (aus, gundul, dll)',
'Indikator baut roda / nut indicator (patah, kurang, dll)','Wheelchock / ganjal roda','Safety cone',
'Kesesuaian P2H (dilakukan & ada pengesahan pengawas)','Masa berlaku & kesesuaian SIMPER',
'Masa berlaku brake test unit','Masa berlaku commissioning unit','Kotak P3K','Fungsi sabuk keselamatan',
'Fungsi radio komunikasi','Fungsi kaca spion','Posisi fatigue camera (tidak tertutup & menghadap ke operator)','Fungsi Wiper');
