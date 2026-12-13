-- ALICIA TOURISM RWANDA - seed data. INSERT IGNORE: existing rows are never overwritten.
-- Coordinates are APPROXIMATE centre points for map display (coordinates_verified = 0). Verify before relying on them.
-- No prices, hotels, availability or contact details are invented: add real ones in the admin panel.
USE alicia_tourism_rwanda;

INSERT IGNORE INTO destination_categories (slug, name) VALUES
 ('national-park','National Parks'),('lake','Lakes'),('mountain','Mountains & Forests'),
 ('wildlife','Wildlife'),('culture','Cultural Tourism'),('museum','Museums'),('city','Cities');

INSERT IGNORE INTO destinations (slug,name,category_id,province,district,description,latitude,longitude) VALUES
 ('volcanoes-national-park','Volcanoes National Park',(SELECT id FROM destination_categories WHERE slug='national-park'),'Northern','Musanze','Rwanda''s mountain gorilla park in the Virunga volcano range.',-1.4800,29.5500),
 ('akagera-national-park','Akagera National Park',(SELECT id FROM destination_categories WHERE slug='national-park'),'Eastern','Kayonza','Savannah, lakes and wetlands along the Tanzanian border.',-1.7000,30.7000),
 ('nyungwe-national-park','Nyungwe National Park',(SELECT id FROM destination_categories WHERE slug='national-park'),'Western','Nyamasheke','A montane rainforest known for primates and birds.',-2.4800,29.2000),
 ('gishwati-mukura-national-park','Gishwati-Mukura National Park',(SELECT id FROM destination_categories WHERE slug='national-park'),'Western','Rutsiro','A restored forest landscape in the Albertine Rift.',-2.3000,29.4000),
 ('lake-kivu','Lake Kivu',(SELECT id FROM destination_categories WHERE slug='lake'),'Western','Rubavu','One of Africa''s Great Lakes on Rwanda''s western border.',-2.0000,29.2500),
 ('lake-muhazi','Lake Muhazi',(SELECT id FROM destination_categories WHERE slug='lake'),'Eastern','Gicumbi','A long, narrow lake east of Kigali.',-1.8800,30.4000),
 ('lake-burera','Lake Burera',(SELECT id FROM destination_categories WHERE slug='lake'),'Northern','Burera','A twin lake in the northern highlands.',-1.4500,29.8500),
 ('lake-ruhondo','Lake Ruhondo',(SELECT id FROM destination_categories WHERE slug='lake'),'Northern','Musanze','The twin of Lake Burera, in volcano country.',-1.5000,29.8000),
 ('lake-ihema','Lake Ihema',(SELECT id FROM destination_categories WHERE slug='lake'),'Eastern','Kayonza','The largest lake in Akagera National Park.',-1.9000,30.7000);

INSERT IGNORE INTO destinations (slug,name,category_id,province,district,description,latitude,longitude) VALUES
 ('kigali-city','Kigali City',(SELECT id FROM destination_categories WHERE slug='city'),'Kigali','Kigali','Rwanda''s capital: a modern, green city with museums, markets, cafes and cultural sites.',-1.9441,30.0619);

INSERT IGNORE INTO website_settings (setting_key, setting_value) VALUES
 ('company_name','ALICIA TOURISM RWANDA'),('contact_email',''),('contact_phone',''),
 ('whatsapp',''),('address',''),('office_hours','');
