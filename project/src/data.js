const asset=(file)=>import.meta.env.BASE_URL+'assets/'+file+'.webp?v=2';
export const products=[
['01','Heavyweight Tee','Washed charcoal',49,'T-shirts','garment-0','#363534','100% cotton jersey'],
['02','Studio Hoodie','Olive',89,'Hoodies','garment-1','#565b43','Heavyweight brushed cotton'],
['03','Relaxed Denim','Vintage blue',99,'Trousers','garment-2','#8e9ba2','100% cotton denim'],
['04','Transit Jacket','Onyx',129,'Jackets','garment-3','#202020','Cotton-blend twill'],
['05','Archive Crew','Oxblood',79,'Sweatshirts','garment-4','#6c292f','Brushed cotton fleece'],
['06','Utility Cargo','Espresso',109,'Trousers','extra-0','#524337','Cotton ripstop'],
['07','Wide Denim','Washed black',99,'Trousers','extra-1','#343333','100% cotton denim'],
['08','Soft Form Crew','Ivory',79,'Sweatshirts','extra-2','#d9d3c3','Cotton fleece'],
['09','Field Cargo','Sand',109,'Trousers','extra-3','#b2a081','Cotton twill'],
['10','Studio Low','Chalk',119,'Footwear','extra-4','#e8e4d9','Leather upper, rubber sole']
].map(([id,name,color,price,category,img,swatch,material])=>({id,name,color,price,category,image:asset(img),swatch,material,sizes:category==='Footwear'?['36','37','38','39','40','41','42','43','44','45','46']:['XS','S','M','L','XL']}));
export const looks=[
['OFF DUTY','Quiet confidence, everyday proportions.',['01','03','10']],
['EARTH FORM','Utility meets comfort in earthy tones.',['02','06']],
['AFTER HOURS','A study in tonal black and relaxed tailoring.',['04','07']],
['STUDIO DAYS','Soft layers, clean lines, easy denim.',['08','03','10']],
['URBAN NOMAD','Rich colour with a utilitarian foundation.',['05','09']]
].map(([name,description,ids],i)=>({name,description,products:ids.map(id=>products.find(p=>p.id===id)),image:asset('look-'+i)}));
export const money=n=>new Intl.NumberFormat('en-DE',{style:'currency',currency:'EUR'}).format(n);
