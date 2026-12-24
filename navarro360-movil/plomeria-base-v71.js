
/* NAVARRO 360 — Plomería supervisada. Solo códigos autorizados, sin precios duplicados. */
(function(){'use strict';
const ROWS=[["7777000641","CPVC","1¼”","Reducciones",""],["7777000640","CPVC","1½”","Reducciones",""],["7777000489","CPVC","1”","Codos",""],["7777000494","CPVC","1”","Codos",""],["7777000510","CPVC","1”","Conectores y adaptadores",""],["7777000511","CPVC","1”","Conectores y adaptadores",""],["7777000516","CPVC","1”","Conectores y adaptadores",""],["7777000517","CPVC","1”","Conectores y adaptadores",""],["7777000500","CPVC","1”","Coples",""],["7777000528","CPVC","1”","Reducciones",""],["7777000529","CPVC","1”","Reducciones",""],["7777000530","CPVC","1”","Reducciones",""],["7777000531","CPVC","1”","Reducciones",""],["7777000523","CPVC","1”","Tapones",""],["7777000501","CPVC","1”","Tees",""],["7777000477","CPVC","1”","Tubos",""],["7777000479","CPVC","1”","Tubos",""],["7777000485","CPVC","1”","Tubos",""],["7777000487","CPVC","1”","Tubos",""],["7777000522","CPVC","1”","Uniones",""],["7503007746214","CPVC","Sin diámetro","Otros accesorios",""],["7503007746221","CPVC","Sin diámetro","Pegamentos y soldadura",""],["7503007746238","CPVC","Sin diámetro","Pegamentos y soldadura",""],["7503007746245","CPVC","Sin diámetro","Pegamentos y soldadura",""],["7777000491","CPVC","½”","Codos",""],["7777000492","CPVC","½”","Codos",""],["7777000496","CPVC","½”","Codos",""],["7777000497","CPVC","½”","Codos",""],["7777000508","CPVC","½”","Conectores y adaptadores",""],["7777000513","CPVC","½”","Conectores y adaptadores",""],["7777000514","CPVC","½”","Conectores y adaptadores",""],["7777000519","CPVC","½”","Conectores y adaptadores",""],["7777000498","CPVC","½”","Coples",""],["7777000524","CPVC","½”","Tapones",""],["7777000503","CPVC","½”","Tees",""],["7777000504","CPVC","½”","Tees",""],["7777000507","CPVC","½”","Tees",""],["7777000476","CPVC","½”","Tubos",""],["7777000481","CPVC","½”","Tubos",""],["7777000482","CPVC","½”","Tubos",""],["7777000486","CPVC","½”","Tubos",""],["7777000520","CPVC","½”","Uniones",""],["7777000490","CPVC","¾”","Codos",""],["7777000493","CPVC","¾”","Codos",""],["7777000495","CPVC","¾”","Codos",""],["7777000509","CPVC","¾”","Conectores y adaptadores",""],["7777000512","CPVC","¾”","Conectores y adaptadores",""],["7777000515","CPVC","¾”","Conectores y adaptadores",""],["7777000518","CPVC","¾”","Conectores y adaptadores",""],["7777000499","CPVC","¾”","Coples",""],["7777000636","CPVC","¾”","Cruces",""],["7777000527","CPVC","¾”","Reducciones",""],["7777000532","CPVC","¾”","Reducciones",""],["7777000534","CPVC","¾”","Reducciones",""],["7777000642","CPVC","¾”","Reducciones",""],["7777000525","CPVC","¾”","Tapones",""],["7777000502","CPVC","¾”","Tees",""],["7777000505","CPVC","¾”","Tees",""],["7777000506","CPVC","¾”","Tees",""],["7777000475","CPVC","¾”","Tubos",""],["7777000480","CPVC","¾”","Tubos",""],["7777000483","CPVC","¾”","Tubos",""],["7777000484","CPVC","¾”","Tubos",""],["7777000521","CPVC","¾”","Uniones",""],["7777000205","Cobre","1”","Codos",""],["7777000206","Cobre","1”","Codos",""],["7777000250","Cobre","1”","Codos",""],["7777000211","Cobre","1”","Conectores y adaptadores",""],["7777000212","Cobre","1”","Conectores y adaptadores",""],["7777000217","Cobre","1”","Coples",""],["7777000218","Cobre","1”","Cruces",""],["7777000251","Cobre","1”","Reducciones",""],["7777000223","Cobre","1”","Tapones",""],["7777000256","Cobre","1”","Tapones",""],["7777000224","Cobre","1”","Tees",""],["7777000230","Cobre","1”","Tees",""],["7777000231","Cobre","1”","Tees",""],["7777000243","Cobre","1”","Tubos",""],["7777000244","Cobre","1”","Tubos",""],["7777000236","Cobre","1”","Uniones",""],["7777000237","Cobre","1”","Yees",""],["7777001684","Cobre","Sin diámetro","Otros accesorios",""],["7501600559231","Cobre","Sin diámetro","Pegamentos y soldadura",""],["7506080660385","Cobre","Sin diámetro","Pegamentos y soldadura",""],["7777000203","Cobre","½”","Codos",""],["7777000208","Cobre","½”","Codos",""],["7777000248","Cobre","½”","Codos",""],["7777000209","Cobre","½”","Conectores y adaptadores",""],["7777000214","Cobre","½”","Conectores y adaptadores",""],["7777000215","Cobre","½”","Coples",""],["7777000220","Cobre","½”","Cruces",""],["7777000221","Cobre","½”","Tapones",""],["7777000254","Cobre","½”","Tapones",""],["7777000227","Cobre","½”","Tees",""],["7777000228","Cobre","½”","Tees",""],["7777000233","Cobre","½”","Tees",""],["7777000241","Cobre","½”","Tubos",""],["7777000247","Cobre","½”","Tubos",""],["7777000257","Cobre","½”","Tubos",""],["7777000234","Cobre","½”","Uniones",""],["7777000239","Cobre","½”","Yees",""],["7777000204","Cobre","¾”","Codos",""],["7777000207","Cobre","¾”","Codos",""],["7777000249","Cobre","¾”","Codos",""],["7777000210","Cobre","¾”","Conectores y adaptadores",""],["7777000213","Cobre","¾”","Conectores y adaptadores",""],["7777000216","Cobre","¾”","Coples",""],["7777000219","Cobre","¾”","Cruces",""],["7777000252","Cobre","¾”","Reducciones",""],["7777000222","Cobre","¾”","Tapones",""],["7777000255","Cobre","¾”","Tapones",""],["7777000226","Cobre","¾”","Tees",""],["7777000229","Cobre","¾”","Tees",""],["7777000232","Cobre","¾”","Tees",""],["7777000242","Cobre","¾”","Tubos",""],["7777000246","Cobre","¾”","Tubos",""],["7777000235","Cobre","¾”","Uniones",""],["7777000238","Cobre","¾”","Yees",""],["7777001789","Cobre","⅜”","Tapones",""],["7777000064","Galvanizado","1¼”","Codo niple",""],["7777000055","Galvanizado","1¼”","Codos 45°",""],["7777000047","Galvanizado","1¼”","Codos 90°",""],["7777000074","Galvanizado","1¼”","Coples",""],["7777000079","Galvanizado","1¼”","Cruces",""],["7777000277","Galvanizado","1¼”","Reducciones bushing",""],["7777000278","Galvanizado","1¼”","Reducciones bushing",""],["7777000279","Galvanizado","1¼”","Reducciones bushing",""],["7777000294","Galvanizado","1¼”","Reducciones campana",""],["7777000295","Galvanizado","1¼”","Reducciones campana",""],["7777000296","Galvanizado","1¼”","Reducciones campana",""],["7777000086","Galvanizado","1¼”","Tapones hembra",""],["7777000093","Galvanizado","1¼”","Tapones macho",""],["7777000065","Galvanizado","1½”","Codo niple",""],["7777000056","Galvanizado","1½”","Codos 45°",""],["7777000049","Galvanizado","1½”","Codos 90°",""],["7777000075","Galvanizado","1½”","Coples",""],["7777000080","Galvanizado","1½”","Cruces",""],["7777000280","Galvanizado","1½”","Reducciones bushing",""],["7777000281","Galvanizado","1½”","Reducciones bushing",""],["7777000282","Galvanizado","1½”","Reducciones bushing",""],["7777000283","Galvanizado","1½”","Reducciones bushing",""],["7777000297","Galvanizado","1½”","Reducciones campana",""],["7777000298","Galvanizado","1½”","Reducciones campana",""],["7777000299","Galvanizado","1½”","Reducciones campana",""],["7777000300","Galvanizado","1½”","Reducciones campana",""],["7777000087","Galvanizado","1½”","Tapones hembra",""],["7777000094","Galvanizado","1½”","Tapones macho",""],["7777000060","Galvanizado","1”","Codo niple",""],["7777000054","Galvanizado","1”","Codos 45°",""],["7777000046","Galvanizado","1”","Codos 90°",""],["7777000068","Galvanizado","1”","Codos rincón",""],["7777000073","Galvanizado","1”","Coples",""],["7777000078","Galvanizado","1”","Cruces",""],["7777000118","Galvanizado","1”","Niples rectos","Rosca corrida"],["7777000130","Galvanizado","1”","Niples rectos","2”"],["7777000135","Galvanizado","1”","Niples rectos","2½”"],["7777000140","Galvanizado","1”","Niples rectos","3”"],["7777000145","Galvanizado","1”","Niples rectos","3½”"],["7777000150","Galvanizado","1”","Niples rectos","4”"],["7777000156","Galvanizado","1”","Niples rectos","4½”"],["7777000162","Galvanizado","1”","Niples rectos","5”"],["7777000167","Galvanizado","1”","Niples rectos","5½”"],["7777000172","Galvanizado","1”","Niples rectos","6”"],["7777000177","Galvanizado","1”","Niples rectos","7”"],["7777000182","Galvanizado","1”","Niples rectos","8”"],["7777000187","Galvanizado","1”","Niples rectos","9”"],["7777000192","Galvanizado","1”","Niples rectos","10”"],["7777000193","Galvanizado","1”","Niples rectos","11”"],["7777000202","Galvanizado","1”","Niples rectos","12”"],["7777000913","Galvanizado","1”","Niples rectos","40 cm"],["7777000914","Galvanizado","1”","Niples rectos","45 cm"],["7777000919","Galvanizado","1”","Niples rectos","50 cm"],["7777000920","Galvanizado","1”","Niples rectos","60 cm"],["7777000926","Galvanizado","1”","Niples rectos","70 cm"],["7777000927","Galvanizado","1”","Niples rectos","80 cm"],["7777000932","Galvanizado","1”","Niples rectos","90 cm"],["7777000933","Galvanizado","1”","Niples rectos","100 cm"],["7777000272","Galvanizado","1”","Reducciones bushing",""],["7777000273","Galvanizado","1”","Reducciones bushing",""],["7777000274","Galvanizado","1”","Reducciones bushing",""],["7777000275","Galvanizado","1”","Reducciones bushing",""],["7777000290","Galvanizado","1”","Reducciones campana",""],["7777000291","Galvanizado","1”","Reducciones campana",""],["7777000292","Galvanizado","1”","Reducciones campana",""],["7777000293","Galvanizado","1”","Reducciones campana",""],["7777000085","Galvanizado","1”","Tapones hembra",""],["7777000092","Galvanizado","1”","Tapones macho",""],["7777000099","Galvanizado","1”","Tees",""],["7777000105","Galvanizado","1”","Tuercas unión",""],["7777000108","Galvanizado","1”","Yees",""],["7777000062","Galvanizado","¼”","Codo niple",""],["7777000050","Galvanizado","¼”","Codos 45°",""],["7777000042","Galvanizado","¼”","Codos 90°",""],["7777000069","Galvanizado","¼”","Coples",""],["7777000115","Galvanizado","¼”","Niples rectos","Rosca corrida"],["7777000121","Galvanizado","¼”","Niples rectos","1½”"],["7777000126","Galvanizado","¼”","Niples rectos","2”"],["7777000131","Galvanizado","¼”","Niples rectos","2½”"],["7777000136","Galvanizado","¼”","Niples rectos","3”"],["7777000141","Galvanizado","¼”","Niples rectos","3½”"],["7777000146","Galvanizado","¼”","Niples rectos","4”"],["7777000152","Galvanizado","¼”","Niples rectos","4½”"],["7777000158","Galvanizado","¼”","Niples rectos","5”"],["7777000163","Galvanizado","¼”","Niples rectos","5½”"],["7777000168","Galvanizado","¼”","Niples rectos","6”"],["7777000173","Galvanizado","¼”","Niples rectos","7”"],["7777000178","Galvanizado","¼”","Niples rectos","8”"],["7777000183","Galvanizado","¼”","Niples rectos","9”"],["7777000188","Galvanizado","¼”","Niples rectos","10”"],["7777000197","Galvanizado","¼”","Niples rectos","11”"],["7777000198","Galvanizado","¼”","Niples rectos","12”"],["7777001073","Galvanizado","¼”","Tapones hembra",""],["7777000088","Galvanizado","¼”","Tapones macho",""],["7777000095","Galvanizado","¼”","Tees",""],["7777000101","Galvanizado","¼”","Tuercas unión",""],["7777000058","Galvanizado","½”","Codo niple",""],["7777000052","Galvanizado","½”","Codos 45°",""],["7777000044","Galvanizado","½”","Codos 90°",""],["7777000066","Galvanizado","½”","Codos rincón",""],["7777000071","Galvanizado","½”","Coples",""],["7777000076","Galvanizado","½”","Cruces",""],["7777000117","Galvanizado","½”","Niples rectos","Rosca corrida"],["7777000123","Galvanizado","½”","Niples rectos","1½”"],["7777000128","Galvanizado","½”","Niples rectos","2”"],["7777000133","Galvanizado","½”","Niples rectos","2½”"],["7777000138","Galvanizado","½”","Niples rectos","3”"],["7777000143","Galvanizado","½”","Niples rectos","3½”"],["7777000148","Galvanizado","½”","Niples rectos","4”"],["7777000154","Galvanizado","½”","Niples rectos","4½”"],["7777000160","Galvanizado","½”","Niples rectos","5”"],["7777000165","Galvanizado","½”","Niples rectos","5½”"],["7777000170","Galvanizado","½”","Niples rectos","6”"],["7777000175","Galvanizado","½”","Niples rectos","7”"],["7777000180","Galvanizado","½”","Niples rectos","8”"],["7777000185","Galvanizado","½”","Niples rectos","9”"],["7777000190","Galvanizado","½”","Niples rectos","10”"],["7777000195","Galvanizado","½”","Niples rectos","11”"],["7777000200","Galvanizado","½”","Niples rectos","12”"],["7777000911","Galvanizado","½”","Niples rectos","40 cm"],["7777000916","Galvanizado","½”","Niples rectos","45 cm"],["7777000917","Galvanizado","½”","Niples rectos","50 cm"],["7777000922","Galvanizado","½”","Niples rectos","60 cm"],["7777000924","Galvanizado","½”","Niples rectos","70 cm"],["7777000929","Galvanizado","½”","Niples rectos","80 cm"],["7777000930","Galvanizado","½”","Niples rectos","90 cm"],["7777000935","Galvanizado","½”","Niples rectos","100 cm"],["7777000267","Galvanizado","½”","Reducciones bushing",""],["7777000268","Galvanizado","½”","Reducciones bushing",""],["7777000285","Galvanizado","½”","Reducciones campana",""],["7777000286","Galvanizado","½”","Reducciones campana",""],["7777000082","Galvanizado","½”","Tapones hembra",""],["7777000090","Galvanizado","½”","Tapones macho",""],["7777000097","Galvanizado","½”","Tees",""],["7777000103","Galvanizado","½”","Tuercas unión",""],["7777000106","Galvanizado","½”","Yees",""],["7777000059","Galvanizado","¾”","Codo niple",""],["7777000053","Galvanizado","¾”","Codos 45°",""],["7777000045","Galvanizado","¾”","Codos 90°",""],["7777000067","Galvanizado","¾”","Codos rincón",""],["7777000072","Galvanizado","¾”","Coples",""],["7777000077","Galvanizado","¾”","Cruces",""],["7777000119","Galvanizado","¾”","Niples rectos","Rosca corrida"],["7777000124","Galvanizado","¾”","Niples rectos","1½”"],["7777000129","Galvanizado","¾”","Niples rectos","2”"],["7777000134","Galvanizado","¾”","Niples rectos","2½”"],["7777000139","Galvanizado","¾”","Niples rectos","3”"],["7777000144","Galvanizado","¾”","Niples rectos","3½”"],["7777000149","Galvanizado","¾”","Niples rectos","4”"],["7777000155","Galvanizado","¾”","Niples rectos","4½”"],["7777000161","Galvanizado","¾”","Niples rectos","5”"],["7777000166","Galvanizado","¾”","Niples rectos","5½”"],["7777000171","Galvanizado","¾”","Niples rectos","6”"],["7777000176","Galvanizado","¾”","Niples rectos","7”"],["7777000181","Galvanizado","¾”","Niples rectos","8”"],["7777000186","Galvanizado","¾”","Niples rectos","9”"],["7777000191","Galvanizado","¾”","Niples rectos","10”"],["7777000194","Galvanizado","¾”","Niples rectos","11”"],["7777000201","Galvanizado","¾”","Niples rectos","12”"],["7777000912","Galvanizado","¾”","Niples rectos","40 cm"],["7777000915","Galvanizado","¾”","Niples rectos","45 cm"],["7777000918","Galvanizado","¾”","Niples rectos","50 cm"],["7777000921","Galvanizado","¾”","Niples rectos","60 cm"],["7777000925","Galvanizado","¾”","Niples rectos","70 cm"],["7777000928","Galvanizado","¾”","Niples rectos","80 cm"],["7777000931","Galvanizado","¾”","Niples rectos","90 cm"],["7777000934","Galvanizado","¾”","Niples rectos","100 cm"],["7777000269","Galvanizado","¾”","Reducciones bushing",""],["7777000270","Galvanizado","¾”","Reducciones bushing",""],["7777000271","Galvanizado","¾”","Reducciones bushing",""],["7777000287","Galvanizado","¾”","Reducciones campana",""],["7777000288","Galvanizado","¾”","Reducciones campana",""],["7777000289","Galvanizado","¾”","Reducciones campana",""],["7777000083","Galvanizado","¾”","Tapones hembra",""],["7777000091","Galvanizado","¾”","Tapones macho",""],["7777000098","Galvanizado","¾”","Tees",""],["7777000104","Galvanizado","¾”","Tuercas unión",""],["7777000107","Galvanizado","¾”","Yees",""],["7777000063","Galvanizado","⅜”","Codo niple",""],["7777000051","Galvanizado","⅜”","Codos 45°",""],["7777000043","Galvanizado","⅜”","Codos 90°",""],["7777000070","Galvanizado","⅜”","Coples",""],["7777000116","Galvanizado","⅜”","Niples rectos","Rosca corrida"],["7777000122","Galvanizado","⅜”","Niples rectos","1½”"],["7777000127","Galvanizado","⅜”","Niples rectos","2”"],["7777000132","Galvanizado","⅜”","Niples rectos","2½”"],["7777000137","Galvanizado","⅜”","Niples rectos","3”"],["7777000142","Galvanizado","⅜”","Niples rectos","3½”"],["7777000147","Galvanizado","⅜”","Niples rectos","4”"],["7777000153","Galvanizado","⅜”","Niples rectos","4½”"],["7777000159","Galvanizado","⅜”","Niples rectos","5”"],["7777000164","Galvanizado","⅜”","Niples rectos","5½”"],["7777000169","Galvanizado","⅜”","Niples rectos","6”"],["7777000174","Galvanizado","⅜”","Niples rectos","7”"],["7777000179","Galvanizado","⅜”","Niples rectos","8”"],["7777000184","Galvanizado","⅜”","Niples rectos","9”"],["7777000189","Galvanizado","⅜”","Niples rectos","10”"],["7777000196","Galvanizado","⅜”","Niples rectos","11”"],["7777000199","Galvanizado","⅜”","Niples rectos","12”"],["7777000266","Galvanizado","⅜”","Reducciones bushing",""],["7777000081","Galvanizado","⅜”","Tapones hembra",""],["7777000089","Galvanizado","⅜”","Tapones macho",""],["7777000096","Galvanizado","⅜”","Tees",""],["7777000102","Galvanizado","⅜”","Tuercas unión",""],["7777001242","Hidráulico","1¼”","Codos",""],["7777001248","Hidráulico","1¼”","Codos",""],["7777001228","Hidráulico","1¼”","Conectores y adaptadores",""],["7777001236","Hidráulico","1¼”","Conectores y adaptadores",""],["7777001222","Hidráulico","1¼”","Coples",""],["7777001196","Hidráulico","1¼”","Llaves y válvulas",""],["7777001183","Hidráulico","1¼”","Reducciones",""],["7777001215","Hidráulico","1¼”","Tapones",""],["7777001208","Hidráulico","1¼”","Tees",""],["7777001189","Hidráulico","1¼”","Tubos",""],["7777001697","Hidráulico","1¼”","Tubos",""],["7777001202","Hidráulico","1¼”","Uniones",""],["7777001241","Hidráulico","1½”","Codos",""],["7777001247","Hidráulico","1½”","Codos",""],["7777001235","Hidráulico","1½”","Conectores y adaptadores",""],["7777001221","Hidráulico","1½”","Coples",""],["7777001195","Hidráulico","1½”","Llaves y válvulas",""],["7777001181","Hidráulico","1½”","Reducciones",""],["7777001182","Hidráulico","1½”","Reducciones",""],["7777001214","Hidráulico","1½”","Tapones",""],["7777001207","Hidráulico","1½”","Tees",""],["7777001188","Hidráulico","1½”","Tubos",""],["7777001696","Hidráulico","1½”","Tubos",""],["7777001201","Hidráulico","1½”","Uniones",""],["7777001243","Hidráulico","1”","Codos",""],["7777001249","Hidráulico","1”","Codos",""],["7777001227","Hidráulico","1”","Conectores y adaptadores",""],["7777001229","Hidráulico","1”","Conectores y adaptadores",""],["7777001237","Hidráulico","1”","Conectores y adaptadores",""],["7777001223","Hidráulico","1”","Coples",""],["7777001197","Hidráulico","1”","Llaves y válvulas",""],["7777001184","Hidráulico","1”","Reducciones",""],["7777001185","Hidráulico","1”","Reducciones",""],["7777001216","Hidráulico","1”","Tapones",""],["7777001209","Hidráulico","1”","Tees",""],["7777001190","Hidráulico","1”","Tubos",""],["7777001698","Hidráulico","1”","Tubos",""],["7777001203","Hidráulico","1”","Uniones",""],["7777001240","Hidráulico","2”","Codos",""],["7777001246","Hidráulico","2”","Codos",""],["7777001226","Hidráulico","2”","Conectores y adaptadores",""],["7777001234","Hidráulico","2”","Conectores y adaptadores",""],["7777001220","Hidráulico","2”","Coples",""],["7777001194","Hidráulico","2”","Llaves y válvulas",""],["7777000018","Hidráulico","2”","Reducciones",""],["7777001213","Hidráulico","2”","Tapones",""],["7777001206","Hidráulico","2”","Tees",""],["7777001187","Hidráulico","2”","Tubos",""],["7777001695","Hidráulico","2”","Tubos",""],["7777001200","Hidráulico","2”","Uniones",""],["710631904119","Hidráulico","Sin diámetro","Coples",""],["710631904126","Hidráulico","Sin diámetro","Coples",""],["7777001685","Hidráulico","Sin diámetro","Uniones",""],["7777001245","Hidráulico","½”","Codos",""],["7777001251","Hidráulico","½”","Codos",""],["7777001233","Hidráulico","½”","Conectores y adaptadores",""],["7777001239","Hidráulico","½”","Conectores y adaptadores",""],["7777001225","Hidráulico","½”","Coples",""],["7777001219","Hidráulico","½”","Cruces",""],["7777001199","Hidráulico","½”","Llaves y válvulas",""],["7777001726","Hidráulico","½”","Llaves y válvulas",""],["7777001212","Hidráulico","½”","Tapones",""],["7777001218","Hidráulico","½”","Tapones",""],["7777001211","Hidráulico","½”","Tees",""],["7777001192","Hidráulico","½”","Tubos",""],["7777001193","Hidráulico","½”","Tubos",""],["7777001205","Hidráulico","½”","Uniones",""],["7777001244","Hidráulico","¾”","Codos",""],["7777001250","Hidráulico","¾”","Codos",""],["7777001232","Hidráulico","¾”","Conectores y adaptadores",""],["7777001238","Hidráulico","¾”","Conectores y adaptadores",""],["7777001224","Hidráulico","¾”","Coples",""],["7777001198","Hidráulico","¾”","Llaves y válvulas",""],["7777001186","Hidráulico","¾”","Reducciones",""],["7777001217","Hidráulico","¾”","Tapones",""],["7777001210","Hidráulico","¾”","Tees",""],["7777001191","Hidráulico","¾”","Tubos",""],["7777001699","Hidráulico","¾”","Tubos",""],["7777001204","Hidráulico","¾”","Uniones",""],["7777000573","PPR / Termofusión","1”","Codos",""],["7777000574","PPR / Termofusión","1”","Codos",""],["7777000579","PPR / Termofusión","1”","Codos",""],["7777000580","PPR / Termofusión","1”","Codos",""],["7777000585","PPR / Termofusión","1”","Codos",""],["7777000591","PPR / Termofusión","1”","Conectores y adaptadores",""],["7777000592","PPR / Termofusión","1”","Conectores y adaptadores",""],["7777000586","PPR / Termofusión","1”","Coples",""],["7777000609","PPR / Termofusión","1”","Reducciones",""],["7777000610","PPR / Termofusión","1”","Reducciones",""],["7777000600","PPR / Termofusión","1”","Tapones",""],["7777000601","PPR / Termofusión","1”","Tees",""],["7777000570","PPR / Termofusión","1”","Tubos",""],["7777000594","PPR / Termofusión","1”","Uniones",""],["7777000572","PPR / Termofusión","½”","Codos",""],["7777000576","PPR / Termofusión","½”","Codos",""],["7777000577","PPR / Termofusión","½”","Codos",""],["7777000582","PPR / Termofusión","½”","Codos",""],["7777000583","PPR / Termofusión","½”","Codos",""],["7777000589","PPR / Termofusión","½”","Conectores y adaptadores",""],["7777000590","PPR / Termofusión","½”","Conectores y adaptadores",""],["7777000588","PPR / Termofusión","½”","Coples",""],["7777001006","PPR / Termofusión","½”","Llaves y válvulas",""],["7777000599","PPR / Termofusión","½”","Tapones",""],["7777000604","PPR / Termofusión","½”","Tees",""],["7777000605","PPR / Termofusión","½”","Tees",""],["7777000606","PPR / Termofusión","½”","Tees",""],["7777000569","PPR / Termofusión","½”","Tubos",""],["7777000593","PPR / Termofusión","½”","Uniones",""],["7777000318","PPR / Termofusión","¾”","Codos",""],["7777000575","PPR / Termofusión","¾”","Codos",""],["7777000578","PPR / Termofusión","¾”","Codos",""],["7777000581","PPR / Termofusión","¾”","Codos",""],["7777000584","PPR / Termofusión","¾”","Codos",""],["7777000321","PPR / Termofusión","¾”","Conectores y adaptadores",""],["7777000322","PPR / Termofusión","¾”","Conectores y adaptadores",""],["7777000319","PPR / Termofusión","¾”","Coples",""],["7777001724","PPR / Termofusión","¾”","Llaves y válvulas",""],["7777000320","PPR / Termofusión","¾”","Reducciones",""],["7777000608","PPR / Termofusión","¾”","Reducciones",""],["7777000598","PPR / Termofusión","¾”","Tapones",""],["7777000603","PPR / Termofusión","¾”","Tees",""],["7777000607","PPR / Termofusión","¾”","Tees",""],["7777000317","PPR / Termofusión","¾”","Tubos",""],["7777000456","PPR / Termofusión","¾”","Uniones",""],["7777000595","PPR / Termofusión","¾”","Uniones",""],["7777000628","PVC","1½”","Codos",""],["7777000629","PVC","1½”","Codos",""],["7777000631","PVC","1½”","Coples",""],["7777001390","PVC","1½”","Coples",""],["7777000632","PVC","1½”","Tapones",""],["7777000630","PVC","1½”","Tees",""],["7777000626","PVC","1½”","Tubos",""],["7777000627","PVC","1½”","Tubos",""],["7777000633","PVC","1½”","Yees",""],["7777001395","PVC","1½”","Yees",""],["7777001405","PVC","2”","Codos",""],["7777001409","PVC","2”","Codos",""],["7777001389","PVC","2”","Coples",""],["7777001385","PVC","2”","Reducciones",""],["7777001656","PVC","2”","Tapones",""],["7777001399","PVC","2”","Tees",""],["7777001410","PVC","2”","Tubos",""],["7777001411","PVC","2”","Tubos",""],["7777001394","PVC","2”","Yees",""],["7777001404","PVC","3”","Codos",""],["7777001408","PVC","3”","Codos",""],["7777001388","PVC","3”","Coples",""],["7777001383","PVC","3”","Reducciones",""],["7777001657","PVC","3”","Tapones",""],["7777001400","PVC","3”","Tees",""],["7777001412","PVC","3”","Tubos",""],["7777001413","PVC","3”","Tubos",""],["7777001393","PVC","3”","Yees",""],["7777001045","PVC","4”","Codos",""],["7777001046","PVC","4”","Codos",""],["7777001403","PVC","4”","Codos",""],["7777001407","PVC","4”","Codos",""],["7777001387","PVC","4”","Coples",""],["7777001382","PVC","4”","Reducciones",""],["7777001384","PVC","4”","Reducciones",""],["7777001659","PVC","4”","Tapones",""],["7777001397","PVC","4”","Tees",""],["7777001401","PVC","4”","Tees",""],["7777001084","PVC","4”","Tubos",""],["7777001085","PVC","4”","Tubos",""],["7777001392","PVC","4”","Yees",""],["7777001402","PVC","6”","Codos",""],["7777001406","PVC","6”","Codos",""],["7777001386","PVC","6”","Coples",""],["7777001381","PVC","6”","Reducciones",""],["7777001660","PVC","6”","Tapones",""],["7777001396","PVC","6”","Tees",""],["7777001082","PVC","6”","Tubos",""],["7777001083","PVC","6”","Tubos",""],["7777001391","PVC","6”","Yees",""],["7777001871","PVC","Sin diámetro","Cruces",""],["7777001609","PVC","Sin diámetro","Otros accesorios",""],["038753323510","PVC","Sin diámetro","Pegamentos y soldadura",""],["7501199462097","PVC","Sin diámetro","Pegamentos y soldadura",""],["7501199462202","PVC","Sin diámetro","Pegamentos y soldadura",""],["7501199467139","PVC","Sin diámetro","Pegamentos y soldadura",""],["7503007746092","PVC","Sin diámetro","Pegamentos y soldadura",""],["7503007746108","PVC","Sin diámetro","Pegamentos y soldadura",""],["7503007746115","PVC","Sin diámetro","Pegamentos y soldadura",""],["7503007746122","PVC","Sin diámetro","Pegamentos y soldadura",""],["7777000387","Polimex","1”","Codos",""],["7777000388","Polimex","1”","Codos",""],["7777000433","Polimex","1”","Coples",""],["7777000444","Polimex","1”","Niples",""],["7777000445","Polimex","1”","Niples",""],["7777000450","Polimex","1”","Niples",""],["7777000451","Polimex","1”","Niples",""],["7777000457","Polimex","1”","Reducciones",""],["7777000458","Polimex","1”","Reducciones",""],["7777000459","Polimex","1”","Reducciones",""],["7777000460","Polimex","1”","Reducciones",""],["7777000439","Polimex","1”","Tapones",""],["7777000432","Polimex","1”","Tees",""],["7777000466","Polimex","1”","Tubos",""],["7777000467","Polimex","1”","Tubos",""],["7777000469","Polimex","1”","Tubos",""],["7777000470","Polimex","1”","Tubos",""],["7777000438","Polimex","1”","Uniones",""],["7790948007096","Polimex","Sin diámetro","Pegamentos y soldadura",""],["7777000385","Polimex","½”","Codos",""],["7777000429","Polimex","½”","Codos",""],["7777000435","Polimex","½”","Coples",""],["7777000468","Polimex","½”","Cruces",""],["7777000442","Polimex","½”","Niples",""],["7777000447","Polimex","½”","Niples",""],["7777000448","Polimex","½”","Niples",""],["7777000453","Polimex","½”","Niples",""],["7777000013","Polimex","½”","Otros accesorios",""],["7777000441","Polimex","½”","Tapones",""],["7777000430","Polimex","½”","Tees",""],["7777000462","Polimex","½”","Tubos",""],["7777000463","Polimex","½”","Tubos",""],["7777000473","Polimex","½”","Tubos",""],["7777000474","Polimex","½”","Tubos",""],["7777000436","Polimex","½”","Uniones",""],["7777000386","Polimex","¾”","Codos",""],["7777000428","Polimex","¾”","Codos",""],["7777000434","Polimex","¾”","Coples",""],["7777000443","Polimex","¾”","Niples",""],["7777000446","Polimex","¾”","Niples",""],["7777000449","Polimex","¾”","Niples",""],["7777000452","Polimex","¾”","Niples",""],["7777000455","Polimex","¾”","Reducciones",""],["7777000461","Polimex","¾”","Reducciones",""],["7777000440","Polimex","¾”","Tapones",""],["7777000431","Polimex","¾”","Tees",""],["7777000464","Polimex","¾”","Tubos",""],["7777000465","Polimex","¾”","Tubos",""],["7777000471","Polimex","¾”","Tubos",""],["7777000472","Polimex","¾”","Tubos",""],["7777000437","Polimex","¾”","Uniones",""]];

// NAVARRO 360 V37 — tubos galvanizados del catálogo real, sin alterar SKU ni precio.
ROWS.push(
  ["7777000109","Galvanizado","½”","Tubos","Tramo 6 m · tapón rojo"],
  ["7777000110","Galvanizado","½”","Tubos","Por metro · tapón rojo"],
  ["7777000113","Galvanizado","1”","Tubos","Tramo 6 m"],
  ["7777000112","Galvanizado","¾”","Tubos","Por metro"],
  ["7777000114","Galvanizado","1”","Tubos","Por metro"],
  ["7777000259","Galvanizado","¾”","Tubos","Tramo 6 m"],
  ["7777001883","Galvanizado","½”","Tubos","Tramo 6 m · tapón azul"],
  ["7777001884","Galvanizado","½”","Tubos","Por metro · tapón azul"]
);

// NAVARRO 360 V39: fontaneria clasificada desde catalogo real
ROWS.push(
  ["7501206696262","Fontanería","General","Reparación y sellado",""],
  ["7506240666684","Fontanería","General","Reparación y sellado",""],
  ["7506240666691","Fontanería","General","Reparación y sellado",""],
  ["7501206696156","Fontanería","General","Reparación y sellado",""],
  ["7501206696163","Fontanería","General","Reparación y sellado",""],
  ["7506240609230","Fontanería","General","Reparación y sellado",""],
  ["7506240681441","Fontanería","General","Reparación y sellado",""],
  ["7506610228238","Fontanería","General","Céspoles y desagües",""],
  ["7506240678212","Fontanería","General","Tinacos y depósitos",""],
  ["7502309734936","Fontanería","General","Regaderas",""],
  ["7502309734943","Fontanería","General","Regaderas",""],
  ["7502309734950","Fontanería","General","Regaderas",""],
  ["7502309734967","Fontanería","General","Regaderas",""],
  ["7506610234079","Fontanería","General","Céspoles y desagües",""],
  ["7506610234093","Fontanería","General","Céspoles y desagües",""],
  ["7506610234109","Fontanería","General","Céspoles y desagües",""],
  ["7506610234116","Fontanería","General","Céspoles y desagües",""],
  ["7506610234123","Fontanería","General","Céspoles y desagües",""],
  ["7506610234024","Fontanería","General","Céspoles y desagües",""],
  ["7506610234031","Fontanería","General","Céspoles y desagües",""],
  ["7506610234048","Fontanería","General","Céspoles y desagües",""],
  ["7506610234055","Fontanería","General","Céspoles y desagües",""],
  ["7506610234062","Fontanería","General","Céspoles y desagües",""],
  ["7506610233850","Fontanería","General","Céspoles y desagües",""],
  ["7506610233867","Fontanería","General","Céspoles y desagües",""],
  ["7506610233874","Fontanería","General","Céspoles y desagües",""],
  ["7506610234000","Fontanería","General","Céspoles y desagües",""],
  ["7506610234017","Fontanería","General","Céspoles y desagües",""],
  ["7506610234840","Fontanería","General","Céspoles y desagües",""],
  ["7506610234857","Fontanería","General","Céspoles y desagües",""],
  ["7506610234864","Fontanería","General","Céspoles y desagües",""],
  ["7506610234871","Fontanería","General","Céspoles y desagües",""],
  ["7506610232129","Fontanería","General","Céspoles y desagües",""],
  ["7506610233485","Fontanería","General","Monomandos",""],
  ["7506610233492","Fontanería","General","Monomandos",""],
  ["7506610234208","Fontanería","General","Monomandos",""],
  ["7506610231696","Fontanería","General","Accesorios para regadera",""],
  ["7506610234574","Fontanería","General","Monomandos",""],
  ["7506610233720","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610233737","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610234383","Fontanería","General","Monomandos",""],
  ["7506610225701","Fontanería","General","Monomandos",""],
  ["7506610225718","Fontanería","General","Monomandos",""],
  ["7506610226401","Fontanería","General","Monomandos",""],
  ["7506610226418","Fontanería","General","Monomandos",""],
  ["7506610226210","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610226227","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610226104","Fontanería","General","Monomandos",""],
  ["7506610222984","Fontanería","General","Monomandos",""],
  ["7506610222991","Fontanería","General","Monomandos",""],
  ["7506610224018","Fontanería","General","Monomandos",""],
  ["7506610224032","Fontanería","General","Monomandos",""],
  ["7506610224049","Fontanería","General","Monomandos",""],
  ["7506610224056","Fontanería","General","Monomandos",""],
  ["7506610224087","Fontanería","General","Monomandos",""],
  ["7506610224094","Fontanería","General","Monomandos",""],
  ["7506610224100","Fontanería","General","Accesorios para regadera",""],
  ["7506610224124","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610225725","Fontanería","General","Monomandos",""],
  ["7506610225732","Fontanería","General","Monomandos",""],
  ["7506610225749","Fontanería","General","Monomandos",""],
  ["7506610225756","Fontanería","General","Monomandos",""],
  ["7506610226425","Fontanería","General","Monomandos",""],
  ["7506610226432","Fontanería","General","Monomandos",""],
  ["7506610226449","Fontanería","General","Monomandos",""],
  ["7506610226456","Fontanería","General","Monomandos",""],
  ["7506610226234","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610226241","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610226258","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610226265","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610226111","Fontanería","General","Monomandos",""],
  ["7506610226128","Fontanería","General","Monomandos",""],
  ["7506610223158","Fontanería","General","Regaderas",""],
  ["7506240608233","Fontanería","General","Regaderas",""],
  ["7506240608240","Fontanería","General","Regaderas",""],
  ["7506240611363","Fontanería","General","Accesorios para regadera",""],
  ["7506240611370","Fontanería","General","Accesorios para regadera",""],
  ["7506240629412","Fontanería","General","Accesorios para regadera",""],
  ["7506240629429","Fontanería","General","Accesorios para regadera",""],
  ["7506240637011","Fontanería","General","Accesorios para regadera",""],
  ["7506610222267","Fontanería","General","Regaderas",""],
  ["7506610222274","Fontanería","General","Regaderas",""],
  ["7506610222281","Fontanería","General","Regaderas",""],
  ["7506610222298","Fontanería","General","Regaderas",""],
  ["7506610222601","Fontanería","General","Regaderas",""],
  ["7506610222618","Fontanería","General","Regaderas",""],
  ["7506610226784","Fontanería","General","Monomandos",""],
  ["7506610226791","Fontanería","General","Monomandos",""],
  ["7506610227101","Fontanería","General","Monomandos",""],
  ["7506610227118","Fontanería","General","Monomandos",""],
  ["7506610228269","Fontanería","General","Accesorios para regadera",""],
  ["7506610227477","Fontanería","General","Monomandos",""],
  ["7506240650447","Fontanería","General","Regaderas",""],
  ["7506240650454","Fontanería","General","Regaderas",""],
  ["7506240650522","Fontanería","General","Regaderas",""],
  ["7506240650539","Fontanería","General","Regaderas",""],
  ["7506240650546","Fontanería","General","Regaderas",""],
  ["7506240650553","Fontanería","General","Regaderas",""],
  ["7506240650560","Fontanería","General","Regaderas",""],
  ["7506240650577","Fontanería","General","Regaderas",""],
  ["7506240633655","Fontanería","General","Accesorios para regadera",""],
  ["7506240633662","Fontanería","General","Accesorios para regadera",""],
  ["7506240633679","Fontanería","General","Accesorios para regadera",""],
  ["7506240644811","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240644828","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240649434","Fontanería","General","Regaderas",""],
  ["7506240649441","Fontanería","General","Regaderas",""],
  ["7506240633594","Fontanería","General","Regaderas",""],
  ["7506240633600","Fontanería","General","Regaderas",""],
  ["7506240633631","Fontanería","General","Regaderas",""],
  ["7506240633648","Fontanería","General","Regaderas",""],
  ["7506240633976","Fontanería","General","Monomandos",""],
  ["7506240633983","Fontanería","General","Monomandos",""],
  ["7506240633990","Fontanería","General","Monomandos",""],
  ["7506240634010","Fontanería","General","Monomandos",""],
  ["7506240634027","Fontanería","General","Monomandos",""],
  ["7506240634034","Fontanería","General","Monomandos",""],
  ["7506240634041","Fontanería","General","Monomandos",""],
  ["7506240634089","Fontanería","General","Monomandos",""],
  ["7506240634096","Fontanería","General","Monomandos",""],
  ["7506240634102","Fontanería","General","Monomandos",""],
  ["7506240634126","Fontanería","General","Monomandos",""],
  ["7506240634133","Fontanería","General","Monomandos",""],
  ["7506240634140","Fontanería","General","Monomandos",""],
  ["7506240634157","Fontanería","General","Monomandos",""],
  ["7506240633921","Fontanería","General","Monomandos",""],
  ["7506240633938","Fontanería","General","Monomandos",""],
  ["7506240633945","Fontanería","General","Accesorios para regadera",""],
  ["7506240633952","Fontanería","General","Accesorios para regadera",""],
  ["7506240634218","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634256","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634225","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634232","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634249","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634263","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634348","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634362","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634294","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634317","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240637028","Fontanería","General","Accesorios para regadera",""],
  ["7506240634386","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240634393","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240614371","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240635734","Fontanería","General","Céspoles y desagües",""],
  ["7506240695103","Fontanería","General","WC y sanitarios",""],
  ["7506240695110","Fontanería","General","WC y sanitarios",""],
  ["7506610209008","Fontanería","General","Céspoles y desagües",""],
  ["7506610209022","Fontanería","General","Céspoles y desagües",""],
  ["7506610224155","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610224162","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610224179","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610222113","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610222120","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240625612","Fontanería","General","Regaderas",""],
  ["7506240625629","Fontanería","General","Regaderas",""],
  ["7506240625636","Fontanería","General","Regaderas",""],
  ["7506240625643","Fontanería","General","Regaderas",""],
  ["7506240625650","Fontanería","General","Regaderas",""],
  ["7506240625667","Fontanería","General","Regaderas",""],
  ["7506240625674","Fontanería","General","Accesorios para regadera",""],
  ["7506240625681","Fontanería","General","Accesorios para regadera",""],
  ["7506240625698","Fontanería","General","Accesorios para regadera",""],
  ["7506240630906","Fontanería","General","Regaderas",""],
  ["7506240630913","Fontanería","General","Regaderas",""],
  ["7506240630920","Fontanería","General","Regaderas",""],
  ["7506240630937","Fontanería","General","Regaderas",""],
  ["7506240630944","Fontanería","General","Regaderas",""],
  ["7506240630951","Fontanería","General","Regaderas",""],
  ["7506240631026","Fontanería","General","Accesorios para regadera",""],
  ["7506240631033","Fontanería","General","Accesorios para regadera",""],
  ["7506240630968","Fontanería","General","Regaderas",""],
  ["7506240630975","Fontanería","General","Regaderas",""],
  ["7506240630982","Fontanería","General","Regaderas",""],
  ["7506240630999","Fontanería","General","Regaderas",""],
  ["7506240631002","Fontanería","General","Regaderas",""],
  ["7506240631019","Fontanería","General","Regaderas",""],
  ["7506240633839","Fontanería","General","Regaderas",""],
  ["7506240633846","Fontanería","General","Regaderas",""],
  ["7506240633792","Fontanería","General","Regaderas",""],
  ["7506240633808","Fontanería","General","Regaderas",""],
  ["7506240633815","Fontanería","General","Regaderas",""],
  ["7506240633822","Fontanería","General","Regaderas",""],
  ["7506610219922","Fontanería","General","Accesorios para regadera",""],
  ["7506610222175","Fontanería","General","Monomandos",""],
  ["7506610217348","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610217355","Fontanería","General","Mezcladoras y grifos",""],
  ["7502309736725","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240672753","Fontanería","General","Céspoles y desagües",""],
  ["7506240672760","Fontanería","General","Céspoles y desagües",""],
  ["7506240694038","Fontanería","General","WC y sanitarios",""],
  ["7506240694069","Fontanería","General","WC y sanitarios",""],
  ["7506610204584","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610204591","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240674948","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240674955","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240681342","Fontanería","General","Céspoles y desagües",""],
  ["7506240692911","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240692928","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240694885","Fontanería","General","Regaderas",""],
  ["7506240694892","Fontanería","General","Regaderas",""],
  ["7506240694908","Fontanería","General","Regaderas",""],
  ["7506240694915","Fontanería","General","Regaderas",""],
  ["7506240694922","Fontanería","General","Regaderas",""],
  ["7506240694939","Fontanería","General","Regaderas",""],
  ["7506240694946","Fontanería","General","Regaderas",""],
  ["7506240694953","Fontanería","General","Regaderas",""],
  ["7506240694960","Fontanería","General","Regaderas",""],
  ["7506240694977","Fontanería","General","Regaderas",""],
  ["7506240694984","Fontanería","General","Regaderas",""],
  ["7506240694991","Fontanería","General","Regaderas",""],
  ["7506240695004","Fontanería","General","Regaderas",""],
  ["7506240695011","Fontanería","General","Regaderas",""],
  ["7506240695028","Fontanería","General","Regaderas",""],
  ["7506240695035","Fontanería","General","Regaderas",""],
  ["7506240695042","Fontanería","General","Regaderas",""],
  ["7506240695059","Fontanería","General","Regaderas",""],
  ["7506240696643","Fontanería","General","Monomandos",""],
  ["7506240696650","Fontanería","General","Monomandos",""],
  ["7506240696667","Fontanería","General","Monomandos",""],
  ["7506240696674","Fontanería","General","Monomandos",""],
  ["7506240696681","Fontanería","General","Monomandos",""],
  ["7506240696698","Fontanería","General","Monomandos",""],
  ["7506240696292","Fontanería","General","Monomandos",""],
  ["7506240696308","Fontanería","General","Monomandos",""],
  ["7506240696315","Fontanería","General","Monomandos",""],
  ["7506240696032","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240696049","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240696063","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240696070","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240696483","Fontanería","General","Monomandos",""],
  ["7506240696490","Fontanería","General","Monomandos",""],
  ["7506240696506","Fontanería","General","Monomandos",""],
  ["7502309735339","Fontanería","General","Mezcladoras y grifos",""],
  ["7502309735346","Fontanería","General","Mezcladoras y grifos",""],
  ["7502309735353","Fontanería","General","Mezcladoras y grifos",""],
  ["7502309735360","Fontanería","General","Accesorios para regadera",""],
  ["7502309735377","Fontanería","General","Accesorios para regadera",""],
  ["7502309735384","Fontanería","General","Accesorios para regadera",""],
  ["7502309735391","Fontanería","General","Accesorios para regadera",""],
  ["7502309735407","Fontanería","General","Accesorios para regadera",""],
  ["7502309735414","Fontanería","General","Accesorios para regadera",""],
  ["7502309735247","Fontanería","General","Monomandos",""],
  ["7502309735254","Fontanería","General","Monomandos",""],
  ["7502309735261","Fontanería","General","Monomandos",""],
  ["7506610207516","Fontanería","General","Céspoles y desagües",""],
  ["7506610207547","Fontanería","General","Céspoles y desagües",""],
  ["7506240694847","Fontanería","General","Accesorios para regadera",""],
  ["7506240694854","Fontanería","General","Accesorios para regadera",""],
  ["7506240694861","Fontanería","General","Accesorios para regadera",""],
  ["7506240694878","Fontanería","General","Accesorios para regadera",""],
  ["7506240698821","Fontanería","General","Regaderas",""],
  ["7506240698838","Fontanería","General","Regaderas",""],
  ["7506240698845","Fontanería","General","Regaderas",""],
  ["7506240698852","Fontanería","General","Regaderas",""],
  ["7506240698869","Fontanería","General","Regaderas",""],
  ["7506240698876","Fontanería","General","Regaderas",""],
  ["7506240698883","Fontanería","General","Regaderas",""],
  ["7506240698890","Fontanería","General","Regaderas",""],
  ["7506240698906","Fontanería","General","Regaderas",""],
  ["7506240698913","Fontanería","General","Regaderas",""],
  ["7506240698920","Fontanería","General","Regaderas",""],
  ["7506240698937","Fontanería","General","Regaderas",""],
  ["7506240698944","Fontanería","General","Regaderas",""],
  ["7506240698951","Fontanería","General","Regaderas",""],
  ["7506240698968","Fontanería","General","Regaderas",""],
  ["7506240698975","Fontanería","General","Regaderas",""],
  ["7506240698982","Fontanería","General","Regaderas",""],
  ["7506240698999","Fontanería","General","Regaderas",""],
  ["7506240699002","Fontanería","General","Accesorios para regadera",""],
  ["7506240699019","Fontanería","General","Accesorios para regadera",""],
  ["7506240699026","Fontanería","General","Accesorios para regadera",""],
  ["7502309739238","Fontanería","General","Monomandos",""],
  ["7502309739245","Fontanería","General","Monomandos",""],
  ["7502309739252","Fontanería","General","Monomandos",""],
  ["7502309739269","Fontanería","General","Monomandos",""],
  ["7502309739276","Fontanería","General","Monomandos",""],
  ["7502309739283","Fontanería","General","Monomandos",""],
  ["7506240678625","Fontanería","General","Céspoles y desagües",""],
  ["7506240679042","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240681182","Fontanería","General","Tinacos y depósitos",""],
  ["7506240681212","Fontanería","General","Tinacos y depósitos",""],
  ["7506240674566","Fontanería","General","Tinacos y depósitos",""],
  ["7506240683759","Fontanería","General","Monomandos",""],
  ["7506240683766","Fontanería","General","Monomandos",""],
  ["7506240697831","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240600510","Fontanería","General","Céspoles y desagües",""],
  ["7506240694083","Fontanería","General","WC y sanitarios",""],
  ["7506240694090","Fontanería","General","WC y sanitarios",""],
  ["7506240692430","Fontanería","General","WC y sanitarios",""],
  ["7506240692447","Fontanería","General","WC y sanitarios",""],
  ["7506240692454","Fontanería","General","WC y sanitarios",""],
  ["7506610203099","Fontanería","General","Monomandos",""],
  ["7506610203303","Fontanería","General","Monomandos",""],
  ["7506240659020","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240637219","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240637226","Fontanería","General","Llaves de paso y válvulas",""],
  ["7502309735803","Fontanería","General","Monomandos",""],
  ["7502309735810","Fontanería","General","Monomandos",""],
  ["7501206684078","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206695968","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240634515","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240634522","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610206533","Fontanería","General","Mezcladoras y grifos",""],
  ["7501206697313","Fontanería","General","Accesorios para regadera",""],
  ["7501206697320","Fontanería","General","Accesorios para regadera",""],
  ["7501206697368","Fontanería","General","Regaderas",""],
  ["7501206697375","Fontanería","General","Regaderas",""],
  ["7501206697382","Fontanería","General","Regaderas",""],
  ["7506240611387","Fontanería","General","Regaderas",""],
  ["7506240637004","Fontanería","General","Regaderas",""],
  ["7506240617761","Fontanería","General","WC y sanitarios",""],
  ["7506240617778","Fontanería","General","WC y sanitarios",""],
  ["7501206698600","Fontanería","General","WC y sanitarios",""],
  ["7501206698938","Fontanería","General","WC y sanitarios",""],
  ["7501206698945","Fontanería","General","WC y sanitarios",""],
  ["7501206699003","Fontanería","General","Céspoles y desagües",""],
  ["7501206699010","Fontanería","General","Céspoles y desagües",""],
  ["7501206699591","Fontanería","General","Céspoles y desagües",""],
  ["7501206699614","Fontanería","General","Céspoles y desagües",""],
  ["7501206687222","Fontanería","General","Monomandos",""],
  ["7501206687239","Fontanería","General","Monomandos",""],
  ["7501206687307","Fontanería","General","Mezcladoras y grifos",""],
  ["7501206687437","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240607663","Fontanería","General","Regaderas",""],
  ["7506240611394","Fontanería","General","Regaderas",""],
  ["7506240633471","Fontanería","General","Regaderas",""],
  ["7506240633488","Fontanería","General","Regaderas",""],
  ["7501206684627","Fontanería","General","Monomandos",""],
  ["7501206686263","Fontanería","General","Mezcladoras y grifos",""],
  ["7501206684641","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240611400","Fontanería","General","Regaderas",""],
  ["7506240611417","Fontanería","General","Regaderas",""],
  ["7506240611424","Fontanería","General","Regaderas",""],
  ["7506240611431","Fontanería","General","Regaderas",""],
  ["7501206687567","Fontanería","General","Regaderas",""],
  ["7506240600275","Fontanería","General","Accesorios para regadera",""],
  ["7506240600282","Fontanería","General","Accesorios para regadera",""],
  ["7506240600299","Fontanería","General","Accesorios para regadera",""],
  ["7501206687642","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240609155","Fontanería","General","Accesorios para regadera",""],
  ["7506240609148","Fontanería","General","Regaderas",""],
  ["7506240611509","Fontanería","General","Accesorios para regadera",""],
  ["7506240611516","Fontanería","General","Accesorios para regadera",""],
  ["7506240608653","Fontanería","General","Accesorios para regadera",""],
  ["7506240608301","Fontanería","General","Accesorios para regadera",""],
  ["7506240629313","Fontanería","General","Céspoles y desagües",""],
  ["7506240629320","Fontanería","General","Céspoles y desagües",""],
  ["7506240629337","Fontanería","General","Céspoles y desagües",""],
  ["7506240618768","Fontanería","General","Monomandos",""],
  ["7506240618775","Fontanería","General","Monomandos",""],
  ["7506240611523","Fontanería","General","Regaderas",""],
  ["7506240611530","Fontanería","General","Regaderas",""],
  ["7506240611547","Fontanería","General","Regaderas",""],
  ["7506240611554","Fontanería","General","Regaderas",""],
  ["7506240611561","Fontanería","General","Regaderas",""],
  ["7506240611578","Fontanería","General","Regaderas",""],
  ["7506240617754","Fontanería","General","WC y sanitarios",""],
  ["7506240629474","Fontanería","General","Céspoles y desagües",""],
  ["7506240629481","Fontanería","General","Céspoles y desagües",""],
  ["7506240687962","Fontanería","General","Accesorios para regadera",""],
  ["7506240687979","Fontanería","General","Accesorios para regadera",""],
  ["7506240687986","Fontanería","General","Accesorios para regadera",""],
  ["7506240627616","Fontanería","General","Monomandos",""],
  ["7506240627623","Fontanería","General","Monomandos",""],
  ["7506240629115","Fontanería","General","Monomandos",""],
  ["7506240629122","Fontanería","General","Monomandos",""],
  ["7506240625124","Fontanería","General","Accesorios para regadera",""],
  ["7506240625131","Fontanería","General","Accesorios para regadera",""],
  ["7506240628897","Fontanería","General","Monomandos",""],
  ["7506240628903","Fontanería","General","Monomandos",""],
  ["7506240629009","Fontanería","General","Monomandos",""],
  ["7506240629016","Fontanería","General","Monomandos",""],
  ["7506240628866","Fontanería","General","Monomandos",""],
  ["7506240628873","Fontanería","General","Monomandos",""],
  ["7506240628927","Fontanería","General","Monomandos",""],
  ["7506240628972","Fontanería","General","Monomandos",""],
  ["7506240628989","Fontanería","General","Monomandos",""],
  ["7506240629030","Fontanería","General","Monomandos",""],
  ["7506240660118","Fontanería","General","Céspoles y desagües",""],
  ["7506240660125","Fontanería","General","Céspoles y desagües",""],
  ["7506240660132","Fontanería","General","Céspoles y desagües",""],
  ["7506240660149","Fontanería","General","Céspoles y desagües",""],
  ["7506240628941","Fontanería","General","Accesorios para regadera",""],
  ["7506240629054","Fontanería","General","Accesorios para regadera",""],
  ["7506240627630","Fontanería","General","Accesorios para regadera",""],
  ["7506240604396","Fontanería","General","Accesorios para regadera",""],
  ["7506240632382","Fontanería","General","Accesorios para regadera",""],
  ["7506240624547","Fontanería","General","Reparación y sellado",""],
  ["7506240692164","Fontanería","General","Reparación y sellado",""],
  ["7506610227224","Fontanería","General","Reparación y sellado",""],
  ["7506240606673","Fontanería","General","Accesorios para regadera",""],
  ["7506240622772","Fontanería","General","Céspoles y desagües",""],
  ["7501206658871","Fontanería","General","Llaves de paso y válvulas",""],
  ["7502309736534","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240654544","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240654551","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240654568","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240654575","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240654582","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240654599","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240658498","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610234086","Fontanería","General","Céspoles y desagües",""],
  ["7506610233836","Fontanería","General","Céspoles y desagües",""],
  ["7506610233843","Fontanería","General","Céspoles y desagües",""],
  ["7506610233881","Fontanería","General","Céspoles y desagües",""],
  ["7506610233898","Fontanería","General","Céspoles y desagües",""],
  ["7506610233546","Fontanería","General","Regaderas",""],
  ["7506610233553","Fontanería","General","Regaderas",""],
  ["7506610232556","Fontanería","General","Céspoles y desagües",""],
  ["7506610232563","Fontanería","General","Céspoles y desagües",""],
  ["7506610232570","Fontanería","General","Céspoles y desagües",""],
  ["7506610232303","Fontanería","General","Mangueras y flexibles",""],
  ["7506610232310","Fontanería","General","Mangueras y flexibles",""],
  ["7506610229402","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610229419","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610223707","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610224278","Fontanería","General","WC y sanitarios",""],
  ["7506610224285","Fontanería","General","WC y sanitarios",""],
  ["7506610224292","Fontanería","General","WC y sanitarios",""],
  ["7506610224506","Fontanería","General","WC y sanitarios",""],
  ["7506610224513","Fontanería","General","WC y sanitarios",""],
  ["7506610224520","Fontanería","General","WC y sanitarios",""],
  ["7506610224537","Fontanería","General","WC y sanitarios",""],
  ["7506610224544","Fontanería","General","WC y sanitarios",""],
  ["7506610222717","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610222892","Fontanería","General","Accesorios para regadera",""],
  ["7506240651338","Fontanería","General","Regaderas",""],
  ["7506240651345","Fontanería","General","Regaderas",""],
  ["7506240651352","Fontanería","General","Regaderas",""],
  ["7506240651369","Fontanería","General","Regaderas",""],
  ["7506240633617","Fontanería","General","Regaderas",""],
  ["7506240633624","Fontanería","General","Regaderas",""],
  ["7506240631477","Fontanería","General","Céspoles y desagües",""],
  ["7506240635727","Fontanería","General","Céspoles y desagües",""],
  ["7506240635741","Fontanería","General","Céspoles y desagües",""],
  ["7506240694588","Fontanería","General","WC y sanitarios",""],
  ["7506240694595","Fontanería","General","WC y sanitarios",""],
  ["7506610209015","Fontanería","General","Céspoles y desagües",""],
  ["7506610222106","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610221796","Fontanería","General","Monomandos",""],
  ["7506610221901","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610219465","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610219939","Fontanería","General","Accesorios para regadera",""],
  ["7506610222182","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610208599","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610208605","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610208612","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610208629","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610208636","Fontanería","General","Llaves de paso y válvulas",""],
  ["7502309736732","Fontanería","General","Llaves de paso y válvulas",""],
  ["7502309736749","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240651895","Fontanería","General","Accesorios para regadera",""],
  ["7506240673859","Fontanería","General","WC y sanitarios",""],
  ["7506240694052","Fontanería","General","WC y sanitarios",""],
  ["7506240695189","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610204560","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610204577","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610207523","Fontanería","General","Céspoles y desagües",""],
  ["7506610207530","Fontanería","General","Céspoles y desagües",""],
  ["7506240679066","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240685098","Fontanería","General","Llaves de paso y válvulas",""],
  ["7502309736527","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610200395","Fontanería","General","Céspoles y desagües",""],
  ["7506240697732","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240697749","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240691334","Fontanería","General","Regaderas",""],
  ["7506240691341","Fontanería","General","Regaderas",""],
  ["7506240697824","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610203389","Fontanería","General","Regaderas",""],
  ["7506610203396","Fontanería","General","Regaderas",""],
  ["7506610203402","Fontanería","General","Regaderas",""],
  ["7506610203419","Fontanería","General","Regaderas",""],
  ["7506240682783","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692462","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692479","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692486","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692516","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692899","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692905","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692912","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692943","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608578","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608585","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608608","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240681359","Fontanería","General","Accesorios para regadera",""],
  ["7506240667681","Fontanería","General","Céspoles y desagües",""],
  ["7506240682738","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240685227","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240685234","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692714","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240652649","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206695746","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206695777","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206695814","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206695944","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206695951","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240620761","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240620778","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240693437","Fontanería","General","Regaderas",""],
  ["7506240693444","Fontanería","General","Regaderas",""],
  ["7501206697108","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697115","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697122","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697153","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697160","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697177","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697184","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697214","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697351","Fontanería","General","Regaderas",""],
  ["7506240600800","Fontanería","General","Regaderas",""],
  ["7506240600701","Fontanería","General","Céspoles y desagües",""],
  ["7506240600718","Fontanería","General","Céspoles y desagües",""],
  ["7506240600725","Fontanería","General","Céspoles y desagües",""],
  ["7506240629351","Fontanería","General","Céspoles y desagües",""],
  ["7501206698983","Fontanería","General","Céspoles y desagües",""],
  ["7501206698990","Fontanería","General","Céspoles y desagües",""],
  ["7501206699423","Fontanería","General","Céspoles y desagües",""],
  ["7501206698952","Fontanería","General","WC y sanitarios",""],
  ["7501206699607","Fontanería","General","Céspoles y desagües",""],
  ["7501206699621","Fontanería","General","Céspoles y desagües",""],
  ["7506240607656","Fontanería","General","Regaderas",""],
  ["7506240610373","Fontanería","General","Regaderas",""],
  ["7506240610366","Fontanería","General","Regaderas",""],
  ["7501206687635","Fontanería","General","Regaderas",""],
  ["7506240608462","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608479","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608486","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608516","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608523","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608530","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608547","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608639","Fontanería","General","Regaderas",""],
  ["7506240608660","Fontanería","General","Accesorios para regadera",""],
  ["7506610216013","Fontanería","General","Tinacos y depósitos",""],
  ["7506240629306","Fontanería","General","Céspoles y desagües",""],
  ["7506240613602","Fontanería","General","Céspoles y desagües",""],
  ["7506240631439","Fontanería","General","Céspoles y desagües",""],
  ["7506240631446","Fontanería","General","Céspoles y desagües",""],
  ["7506240631453","Fontanería","General","Céspoles y desagües",""],
  ["7501206689271","Fontanería","General","Accesorios para regadera",""],
  ["7501206689288","Fontanería","General","Mezcladoras y grifos",""],
  ["7501206689455","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240604822","Fontanería","General","Accesorios para regadera",""],
  ["7506240604853","Fontanería","General","Accesorios para regadera",""],
  ["7506240605102","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240605201","Fontanería","General","Mezcladoras y grifos",""],
  ["7506240613428","Fontanería","General","Accesorios para regadera",""],
  ["7506240614654","Fontanería","General","Accesorios para regadera",""],
  ["7506240614661","Fontanería","General","Accesorios para regadera",""],
  ["7506240614678","Fontanería","General","Accesorios para regadera",""],
  ["7506240614685","Fontanería","General","Accesorios para regadera",""],
  ["7506240614715","Fontanería","General","Accesorios para regadera",""],
  ["7506240614951","Fontanería","General","Accesorios para regadera",""],
  ["7506240614968","Fontanería","General","Accesorios para regadera",""],
  ["7506240614975","Fontanería","General","Accesorios para regadera",""],
  ["7506240614982","Fontanería","General","Accesorios para regadera",""],
  ["7506240615019","Fontanería","General","Accesorios para regadera",""],
  ["7506240615026","Fontanería","General","Accesorios para regadera",""],
  ["7506240615064","Fontanería","General","Accesorios para regadera",""],
  ["7506240615071","Fontanería","General","Accesorios para regadera",""],
  ["7506240620914","Fontanería","General","Accesorios para regadera",""],
  ["7506240620921","Fontanería","General","Accesorios para regadera",""],
  ["7506240620945","Fontanería","General","Accesorios para regadera",""],
  ["7506240620952","Fontanería","General","Accesorios para regadera",""],
  ["7506240643197","Fontanería","General","Accesorios para regadera",""],
  ["7506240643203","Fontanería","General","Accesorios para regadera",""],
  ["7506240643210","Fontanería","General","Accesorios para regadera",""],
  ["7506240643227","Fontanería","General","Accesorios para regadera",""],
  ["7506240654650","Fontanería","General","Accesorios para regadera",""],
  ["7506240654667","Fontanería","General","Accesorios para regadera",""],
  ["7506240654674","Fontanería","General","Accesorios para regadera",""],
  ["7506240699361","Fontanería","General","Accesorios para regadera",""],
  ["7506240699408","Fontanería","General","Accesorios para regadera",""],
  ["7506610201033","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610201040","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610201057","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610201064","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610201071","Fontanería","General","Mezcladoras y grifos",""],
  ["7506610201101","Fontanería","General","Accesorios para regadera",""],
  ["7506610201118","Fontanería","General","Accesorios para regadera",""],
  ["7506610201125","Fontanería","General","Accesorios para regadera",""],
  ["7506240658450","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240658467","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240658474","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240628224","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240628231","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240628248","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692523","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692530","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692547","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692578","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692585","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692592","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692608","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692639","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692660","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692677","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692684","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610223684","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506610223691","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692493","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692509","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692929","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692936","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608592","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692554","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692561","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692615","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692622","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692691","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206692707","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697139","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697146","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697191","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501206697207","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608493","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506240608509","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506344164505","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506344162228","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501973731302","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501605507213","Fontanería","General","Mangueras y flexibles",""],
  ["710631908285","Fontanería","General","Mangueras y flexibles",""],
  ["710631908308","Fontanería","General","Mangueras y flexibles",""],
  ["710631908292","Fontanería","General","Mangueras y flexibles",""],
  ["710631905710","Fontanería","General","Mangueras y flexibles",""],
  ["7506344151550","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501973705761","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506325114505","Fontanería","General","Céspoles y desagües",""],
  ["7777000672","Fontanería","General","Tinacos y depósitos",""],
  ["7777000673","Fontanería","General","Tinacos y depósitos",""],
  ["7777000674","Fontanería","General","Tinacos y depósitos",""],
  ["7190642014015","Fontanería","General","Mezcladoras y grifos",""],
  ["7777000761","Fontanería","General","Tinacos y depósitos",""],
  ["7777000762","Fontanería","General","Tinacos y depósitos",""],
  ["7506325101062","Fontanería","General","Céspoles y desagües",""],
  ["710631903358","Fontanería","General","Mangueras y flexibles",""],
  ["7506069015182","Fontanería","General","Mezcladoras y grifos",""],
  ["8501728197703","Fontanería","General","Céspoles y desagües",""],
  ["7777000863","Fontanería","General","Tinacos y depósitos",""],
  ["7501973716170","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501973705778","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501973709288","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506344151567","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506325107361","Fontanería","General","Céspoles y desagües",""],
  ["7506325107408","Fontanería","General","Céspoles y desagües",""],
  ["7506325100812","Fontanería","General","Céspoles y desagües",""],
  ["7506325101468","Fontanería","General","Céspoles y desagües",""],
  ["7506325110248","Fontanería","General","Céspoles y desagües",""],
  ["7506325101376","Fontanería","General","Céspoles y desagües",""],
  ["7506325120391","Fontanería","General","Céspoles y desagües",""],
  ["16160617","Fontanería","General","Céspoles y desagües",""],
  ["7777000979","Fontanería","General","Céspoles y desagües",""],
  ["7190611804012","Fontanería","General","Monomandos",""],
  ["7506384003765","Fontanería","General","Monomandos",""],
  ["7506069077753","Fontanería","General","Monomandos",""],
  ["7506384002065","Fontanería","General","Monomandos",""],
  ["7518680013010","Fontanería","General","Mezcladoras y grifos",""],
  ["7777001014","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506384002010","Fontanería","General","Mezcladoras y grifos",""],
  ["7777001039","Fontanería","General","Monomandos",""],
  ["7777001261","Fontanería","General","Accesorios para regadera",""],
  ["737186599553","Fontanería","General","Regaderas",""],
  ["7506384003796","Fontanería","General","Céspoles y desagües",""],
  ["7506356300939","Fontanería","General","WC y sanitarios",""],
  ["7506344150973","Fontanería","General","Regaderas",""],
  ["7518650018014","Fontanería","General","Regaderas",""],
  ["8421152017111","Fontanería","General","Céspoles y desagües",""],
  ["7777001616","Fontanería","General","Reparación y sellado",""],
  ["7506325116127","Fontanería","General","Céspoles y desagües",""],
  ["7506325114277","Fontanería","General","Céspoles y desagües",""],
  ["7518510363018","Fontanería","General","Accesorios para regadera",""],
  ["7506384001747","Fontanería","General","Mezcladoras y grifos",""],
  ["7503039453593","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506325113034","Fontanería","General","Céspoles y desagües",""],
  ["7777001639","Fontanería","General","Céspoles y desagües",""],
  ["7503024404395","Fontanería","General","Accesorios para regadera",""],
  ["7501973705785","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501973705723","Fontanería","General","Llaves de paso y válvulas",""],
  ["7190670011017","Fontanería","General","Céspoles y desagües",""],
  ["7506384001068","Fontanería","General","Mezcladoras y grifos",""],
  ["7506344136120","Fontanería","General","Céspoles y desagües",""],
  ["7501973758729","Fontanería","General","Accesorios para regadera",""],
  ["710631917393","Fontanería","General","Céspoles y desagües",""],
  ["7777001758","Fontanería","General","Céspoles y desagües",""],
  ["7506384001105","Fontanería","General","Mezcladoras y grifos",""],
  ["636660650523","Fontanería","General","Llaves de paso y válvulas",""],
  ["737186580032","Fontanería","General","Regaderas",""],
  ["7506344146730","Fontanería","General","Monomandos",""],
  ["7518650016010","Fontanería","General","Regaderas",""],
  ["7518650060013","Fontanería","General","Regaderas",""],
  ["7506325101475","Fontanería","General","Céspoles y desagües",""],
  ["7777001852","Fontanería","General","Reparación y sellado",""],
  ["7506384003819","Fontanería","General","Céspoles y desagües",""],
  ["032888022034","Fontanería","General","Llaves de paso y válvulas",""],
  ["7501973707772","Fontanería","General","Regaderas",""],
  ["7506459000200","Fontanería","General","Llaves de paso y válvulas",""],
  ["7506459000286","Fontanería","General","Llaves de paso y válvulas",""],
  ["636660651926","Fontanería","General","Llaves de paso y válvulas",""],
  ["7777001881","Fontanería","General","Mezcladoras y grifos",""]
);
/* V30.3.3 — Válvulas auditadas contra catálogo vigente 23/11/2026.
   Se conserva el índice anterior de Fontanería para no perder accesos existentes.
   Dentro de cada material, una ficha por código y medida. */
const VALVULAS_MATERIAL_V3033=[["7506240654513","PPR / Termofusión","½”","Válvulas",""],["7506240654520","PPR / Termofusión","¾”","Válvulas",""],["7506240654537","PPR / Termofusión","1”","Válvulas",""],["7506240654544","PPR / Termofusión","½”","Válvulas",""],["7506240654551","PPR / Termofusión","¾”","Válvulas",""],["7506240654568","PPR / Termofusión","1”","Válvulas",""],["7506240654575","PPR / Termofusión","½”","Válvulas",""],["7506240654582","PPR / Termofusión","¾”","Válvulas",""],["7506240654599","PPR / Termofusión","1”","Válvulas",""],["7506240658481","CPVC","½”","Válvulas",""],["7506240658498","CPVC","½”","Válvulas",""],["7506610231276","PPR / Termofusión","½”","Válvulas",""],["7506610231283","PPR / Termofusión","¾”","Válvulas",""],["7506610231290","PPR / Termofusión","1”","Válvulas",""],["7506610231429","Hidráulico","½”","Válvulas",""],["7506610231436","Hidráulico","¾”","Válvulas",""],["7506610231443","Hidráulico","1”","Válvulas",""],["7506610231474","PVC","2”","Válvulas",""],["7506610231481","Hidráulico","½”","Válvulas",""],["7506610231498","Hidráulico","¾”","Válvulas",""],["7506610231634","Hidráulico","1”","Válvulas",""],["7506610231627","PVC","2”","Válvulas",""],["7506610223707","PPR / Termofusión","2”","Válvulas",""],["7506610222717","CPVC","2”","Válvulas",""],["7501206697108","Hidráulico","½”","Válvulas",""],["7501206697115","Hidráulico","¾”","Válvulas",""],["7501206697122","Hidráulico","1”","Válvulas",""],["7501206697153","PVC","2”","Válvulas",""],["7501206697160","Hidráulico","½”","Válvulas",""],["7501206697177","Hidráulico","¾”","Válvulas",""],["7501206697184","Hidráulico","1”","Válvulas",""],["7501206697214","PVC","2”","Válvulas",""],["7506240658450","CPVC","½”","Válvulas",""],["7506240658467","CPVC","¾”","Válvulas",""],["7506240658474","CPVC","1”","Válvulas",""],["7506240628224","CPVC","½”","Válvulas",""],["7506240628231","CPVC","¾”","Válvulas",""],["7506240628248","CPVC","1”","Válvulas",""],["7506610231450","Hidráulico","1¼”","Válvulas",""],["7506610231467","PVC","1½”","Válvulas",""],["7506610231603","Hidráulico","1¼”","Válvulas",""],["7506610231610","PVC","1½”","Válvulas",""],["7506610223684","PPR / Termofusión","1¼”","Válvulas",""],["7506610223691","PPR / Termofusión","1½”","Válvulas",""],["7501206697139","Hidráulico","1¼”","Válvulas",""],["7501206697146","PVC","1½”","Válvulas",""],["7501206697191","Hidráulico","1¼”","Válvulas",""],["7501206697207","PVC","1½”","Válvulas",""],["7777001199","Hidráulico","½”","Válvulas",""],["7777001198","Hidráulico","¾”","Válvulas",""],["7777001197","Hidráulico","1”","Válvulas",""],["7777001196","Hidráulico","1¼”","Válvulas",""],["7777001195","Hidráulico","1½”","Válvulas",""],["7777001194","Hidráulico","2”","Válvulas",""],["7777001006","PPR / Termofusión","½”","Válvulas",""],["7777001724","PPR / Termofusión","¾”","Válvulas",""],["7777001726","Hidráulico","½”","Válvulas",""],["7777001898","PPR / Termofusión","1”","Válvulas",""]];
const VALVULAS_TRASLADADAS_V3037=new Set(["7506610231429","7506610231436","7506610231443","7506610231481","7506610231498","7506610231634","7501206697108","7501206697115","7501206697122","7501206697160","7501206697177","7501206697184","7506610231450","7506610231603","7501206697139","7501206697191"]);
for(let i=ROWS.length-1;i>=0;i--){if(ROWS[i][1]==='PVC'&&VALVULAS_TRASLADADAS_V3037.has(ROWS[i][0]))ROWS.splice(i,1);}
for(const row of VALVULAS_MATERIAL_V3033){
 const idx=ROWS.findIndex(r=>r[0]===row[0]&&r[1]===row[1]);
 if(idx===-1)ROWS.push(row);else ROWS[idx]=row;
}
const MATERIALS=['PVC','CPVC','Hidráulico','Polimex','PPR / Termofusión','Cobre','Galvanizado','Fontanería'];
/* NAVARRO_PVC_FOTOS_10 */
const NAVARRO_PVC_FOTOS_10={'7777000628':'navarro-pvc-7777000628.webp','7777000629':'navarro-pvc-7777000629.webp','7777000631':'navarro-pvc-7777000631.webp','7777001390':'navarro-pvc-7777001390.webp','7777000632':'navarro-pvc-7777000632.webp','7777000630':'navarro-pvc-7777000630.webp','7777000626':'navarro-pvc-7777000626.webp','7777000627':'navarro-pvc-7777000627.webp','7777000633':'navarro-pvc-7777000633.webp','7777001395':'navarro-pvc-7777001395.webp'};
/* NAVARRO_PVC_TODAS_MEDIDAS_V1 */
const NAVARRO_PVC_FOTOS_TODAS={"7777000628":"navarro-pvc-7777000628.webp","7777000629":"navarro-pvc-7777000629.webp","7777000631":"navarro-pvc-7777000631.webp","7777001390":"navarro-pvc-7777001390.webp","7777000632":"navarro-pvc-7777000632.webp","7777000630":"navarro-pvc-7777000630.webp","7777000626":"navarro-pvc-7777000626.webp","7777000627":"navarro-pvc-7777000627.webp","7777000633":"navarro-pvc-7777000633.webp","7777001395":"navarro-pvc-7777001395.webp","7777001405":"navarro-pvc-forma-codo45.webp","7777001409":"navarro-pvc-forma-codo90.webp","7777001389":"navarro-pvc-forma-cople.webp","7777001656":"navarro-pvc-forma-tapon.webp","7777001399":"navarro-pvc-forma-tee.webp","7777001410":"navarro-pvc-forma-tubo.webp","7777001411":"navarro-pvc-forma-tubo.webp","7777001394":"navarro-pvc-forma-yee.webp","7777001404":"navarro-pvc-forma-codo45.webp","7777001408":"navarro-pvc-forma-codo90.webp","7777001388":"navarro-pvc-forma-cople.webp","7777001657":"navarro-pvc-forma-tapon.webp","7777001400":"navarro-pvc-forma-tee.webp","7777001412":"navarro-pvc-forma-tubo.webp","7777001413":"navarro-pvc-forma-tubo.webp","7777001393":"navarro-pvc-forma-yee.webp","7777001403":"navarro-pvc-forma-codo45.webp","7777001407":"navarro-pvc-forma-codo90.webp","7777001387":"navarro-pvc-forma-cople.webp","7777001659":"navarro-pvc-forma-tapon.webp","7777001397":"navarro-pvc-forma-tee.webp","7777001084":"navarro-pvc-forma-tubo.webp","7777001085":"navarro-pvc-forma-tubo.webp","7777001392":"navarro-pvc-forma-yee.webp","7777001402":"navarro-pvc-forma-codo45.webp","7777001406":"navarro-pvc-forma-codo90.webp","7777001386":"navarro-pvc-forma-cople.webp","7777001660":"navarro-pvc-forma-tapon.webp","7777001396":"navarro-pvc-forma-tee.webp","7777001082":"navarro-pvc-forma-tubo.webp","7777001083":"navarro-pvc-forma-tubo.webp","7777001391":"navarro-pvc-forma-yee.webp"};
/* NAVARRO_PVC_18_FOTOS_ESPECIALES_V1 */
const NAVARRO_PVC_FOTOS_ESPECIALES={"7777001385":"navarro-pvc-especial-7777001385.webp","7777001383":"navarro-pvc-especial-7777001383.webp","7777001382":"navarro-pvc-especial-7777001382.webp","7777001384":"navarro-pvc-especial-7777001384.webp","7777001381":"navarro-pvc-especial-7777001381.webp","7777001045":"navarro-pvc-especial-7777001045.webp","7777001046":"navarro-pvc-especial-7777001046.webp","7777001401":"navarro-pvc-especial-7777001401.webp","7777001871":"navarro-pvc-especial-7777001871.webp","7777001609":"navarro-pvc-especial-7777001609.webp","038753323510":"navarro-pvc-especial-038753323510.webp","7501199462097":"navarro-pvc-especial-7501199462097.webp","7501199462202":"navarro-pvc-especial-7501199462202.webp","7501199467139":"navarro-pvc-especial-7501199467139.webp","7503007746092":"navarro-pvc-especial-7503007746092.webp","7503007746108":"navarro-pvc-especial-7503007746108.webp","7503007746115":"navarro-pvc-especial-7503007746115.webp","7503007746122":"navarro-pvc-especial-7503007746122.webp"};
/* NAVARRO_CPVC_CREMA_64_V1 */
const NAVARRO_CPVC_FOTOS={"7777000641":"navarro-cpvc-crema-7777000641.webp","7777000640":"navarro-cpvc-crema-7777000640.webp","7777000489":"navarro-cpvc-crema-7777000489.webp","7777000494":"navarro-cpvc-crema-7777000494.webp","7777000510":"navarro-cpvc-crema-7777000510.webp","7777000511":"navarro-cpvc-crema-7777000511.webp","7777000516":"navarro-cpvc-crema-7777000516.webp","7777000517":"navarro-cpvc-crema-7777000517.webp","7777000500":"navarro-cpvc-crema-7777000500.webp","7777000528":"navarro-cpvc-crema-7777000528.webp","7777000529":"navarro-cpvc-crema-7777000529.webp","7777000530":"navarro-cpvc-crema-7777000530.webp","7777000531":"navarro-cpvc-crema-7777000531.webp","7777000523":"navarro-cpvc-crema-7777000523.webp","7777000501":"navarro-cpvc-crema-7777000501.webp","7777000477":"navarro-cpvc-crema-7777000477.webp","7777000479":"navarro-cpvc-crema-7777000479.webp","7777000485":"navarro-cpvc-crema-7777000485.webp","7777000487":"navarro-cpvc-crema-7777000487.webp","7777000522":"navarro-cpvc-crema-7777000522.webp","7503007746214":"navarro-cpvc-crema-7503007746214.webp","7503007746221":"navarro-cpvc-crema-7503007746221.webp","7503007746238":"navarro-cpvc-crema-7503007746238.webp","7503007746245":"navarro-cpvc-crema-7503007746245.webp","7777000491":"navarro-cpvc-crema-7777000491.webp","7777000492":"navarro-cpvc-crema-7777000492.webp","7777000496":"navarro-cpvc-crema-7777000496.webp","7777000497":"navarro-cpvc-crema-7777000497.webp","7777000508":"navarro-cpvc-crema-7777000508.webp","7777000513":"navarro-cpvc-crema-7777000513.webp","7777000514":"navarro-cpvc-crema-7777000514.webp","7777000519":"navarro-cpvc-crema-7777000519.webp","7777000498":"navarro-cpvc-crema-7777000498.webp","7777000524":"navarro-cpvc-crema-7777000524.webp","7777000503":"navarro-cpvc-crema-7777000503.webp","7777000504":"navarro-cpvc-crema-7777000504.webp","7777000507":"navarro-cpvc-crema-7777000507.webp","7777000476":"navarro-cpvc-crema-7777000476.webp","7777000481":"navarro-cpvc-crema-7777000481.webp","7777000482":"navarro-cpvc-crema-7777000482.webp","7777000486":"navarro-cpvc-crema-7777000486.webp","7777000520":"navarro-cpvc-crema-7777000520.webp","7777000490":"navarro-cpvc-crema-7777000490.webp","7777000493":"navarro-cpvc-crema-7777000493.webp","7777000495":"navarro-cpvc-crema-7777000495.webp","7777000509":"navarro-cpvc-crema-7777000509.webp","7777000512":"navarro-cpvc-crema-7777000512.webp","7777000515":"navarro-cpvc-crema-7777000515.webp","7777000518":"navarro-cpvc-crema-7777000518.webp","7777000499":"navarro-cpvc-crema-7777000499.webp","7777000636":"navarro-cpvc-crema-7777000636.webp","7777000527":"navarro-cpvc-crema-7777000527.webp","7777000532":"navarro-cpvc-crema-7777000532.webp","7777000534":"navarro-cpvc-crema-7777000534.webp","7777000642":"navarro-cpvc-crema-7777000642.webp","7777000525":"navarro-cpvc-crema-7777000525.webp","7777000502":"navarro-cpvc-crema-7777000502.webp","7777000505":"navarro-cpvc-crema-7777000505.webp","7777000506":"navarro-cpvc-crema-7777000506.webp","7777000475":"navarro-cpvc-crema-7777000475.webp","7777000480":"navarro-cpvc-crema-7777000480.webp","7777000483":"navarro-cpvc-crema-7777000483.webp","7777000484":"navarro-cpvc-crema-7777000484.webp","7777000521":"navarro-cpvc-crema-7777000521.webp"};
const SYMBOLS={'PVC':'🟠','CPVC':'🟡','Hidráulico':'🔵','Polimex':'🔴','PPR / Termofusión':'🟢','Cobre':'🟤','Galvanizado':'⚙️','Fontanería':'🚰'};
const sizeOrder=['¼”','⅜”','½”','¾”','1”','1¼”','1½”','2”','2½”','3”','4”','6”','Sin diámetro'];
const textSafe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function unique(items){return [...new Set(items)];}
function orderedSizes(items){return unique(items).sort((a,b)=>sizeOrder.indexOf(a)-sizeOrder.indexOf(b));}
function create({dictionary,panel,onChange,isInactive=()=>false}){
 let state={material:'',section:'',size:'',family:'',length:''},lastPanelMarkup=null;
 const offered=r=>dictionary.has(String(r[0]))&&!isInactive(String(r[0]))&&(window.NAVARRO_DEPARTAMENTOS_V3288?.belongs(String(r[0]),'Plomería')??true);
 const count=rs=>rs.filter(offered).length;
 const built=new Set(ROWS.map(r=>String(r[0])));
 let cached=null,rev=-1;
 function available(){
  const api=window.NAVARRO_DEPARTAMENTOS_V3288,now=api?.revision?.()||0;
  if(cached&&now===rev)return cached;
  const supplemental=[];
  for(const p of api?.rows('Plomería')||[]){
   if(!p.dynamicAlta||built.has(p.id))continue;
   const material=p.family==='PPR'?'PPR / Termofusión':p.family;
   if(!['PVC','CPVC','Hidráulico','PPR / Termofusión','Cobre','Galvanizado'].includes(material))continue;
   const n=p.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
   // One explicit nominal diameter; reducing connectors and nipples need two/length metadata and are not guessed.
   if(/REDUCCION|REDUCTOR|NIPLE|\sX\s|\bPIPA\b/.test(n))continue;
   const mm=n.match(/\b(?:DE|MEDIDA)\s+(?:(1|2|3|4)\s+(?:Y\s+)?)?(1[/-]2|3[/-]4|1[/-]4|MEDIA|TRES CUARTOS)\b/);
   if(!mm)continue;
   const symbol=/^1[/-]4$/.test(mm[2])?'¼':/(?:^3[/-]4$|TRES CUARTOS)/.test(mm[2])?'¾':'½';
   if(material==='PVC'&&(!mm[1]||symbol!=='½'))continue;
   const size=(mm[1]||'')+symbol+'”';
   // Keep the existing size vocabulary. Selectable dimensions never expand due to this overlay.
   if(!ROWS.some(r=>r[1]===material&&r[2]===size))continue;
   const type=/\bCODO\b/.test(n)?(material==='Galvanizado'&&/\b(?:45|90)\b/.test(n)?(/\b45\b/.test(n)?'Codos 45°':'Codos 90°'):'Codos'):/\bTEE\b/.test(n)?'Tes':/\bCOPLE\b/.test(n)?'Coples':/\bTUBO\b/.test(n)?'Tubos':/\b(?:CONECTOR|ADAPTADOR)\b/.test(n)?'Conectores y adaptadores':/\bTAPON\b/.test(n)?'Tapones':/\bVALVULA\b/.test(n)?'Válvulas':'';
   if(!type||!ROWS.some(r=>r[1]===material&&r[2]===size&&r[3]===type))continue;
   supplemental.push([p.id,material,size,type,'']);
  }
  rev=now;cached=[...ROWS,...supplemental];return cached;
 }
 // Fixed presentation slots. Original material, diameter, section and length rules remain unchanged.
 const fixedPresentations=['Todos','Tubos','Codos','Coples','Macho','Hembra','Tee','Tapones','Uniones','Válvulas','Reducciones','Cruces'];
 const extraPresentations=['Niples','Cuerda corrida','Yees','Pegamentos','Otros'];
 const isCuerdaCorrida=r=>r[1]==='Galvanizado'&&r[3]==='Niples rectos'&&/^(?:ROSCA|CUERDA) CORRIDA$/i.test(String(r[4]||'').trim());
 function presentation(r){
  const raw=String(r[3]||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
  if(/^TUBOS?$/.test(raw))return 'Tubos';
  if(/^CODO/.test(raw))return 'Codos'; // Includes 45°, 90°, nipple and corner elbows.
  if(/^COPLES?$/.test(raw))return 'Coples';
  if(/^TE[ES]*$/.test(raw))return 'Tee';
  if(/^TAPON/.test(raw))return 'Tapones'; // Tapones macho/hembra are still tapones.
  if(/^UNION|^TUERCAS? UNION/.test(raw))return 'Uniones';
  if(/^VALVULA/.test(raw))return 'Válvulas';
  if(/^REDUCCION/.test(raw))return 'Reducciones';
  if(/^CRUC/.test(raw))return 'Cruces';
  if(isCuerdaCorrida(r))return 'Cuerda corrida';
  if(/^NIPLE/.test(raw))return 'Niples';
  if(/^YEE/.test(raw))return 'Yees';
  if(/^PEGAMENTO|^SOLDADURA/.test(raw)||(r[1]==='CPVC'&&String(r[0])==='7503007746214'))return 'Pegamentos';
  if(/^CONECTOR|^ADAPTADOR/.test(raw)){
   const name=String(dictionary.get(String(r[0]))?.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
   const male=/\bMACHOS?\b|\bROSCA (?:EXTERIOR|EXTERNA)\b/.test(name);
   const female=/\bHEMBRAS?\b|\bROSCA (?:INTERIOR|INTERNA)\b/.test(name);
   if(male&&!female)return 'Macho';
   if(female&&!male)return 'Hembra';
  }
  return 'Otros';
 }
 // Galvanizado has exactly two sections: all connections including tubes and fully threaded nipples, and other straight nipples by length.
 const sectionRows=()=>available().filter(r=>offered(r)&&(!state.material||r[1]===state.material)&&(!state.section||(state.section==='Niples rectos'?r[3]==='Niples rectos'&&!isCuerdaCorrida(r):r[3]!=='Niples rectos'||isCuerdaCorrida(r))));
 const sizedRows=()=>sectionRows().filter(r=>!state.size||r[2]===state.size||(r[2]==='Sin diámetro'&&presentation(r)==='Pegamentos'));
 const familyOf=r=>state.material==='Fontanería'?r[3]:presentation(r);
 const exact=()=>sizedRows().filter(r=>(!state.family||familyOf(r)===state.family)&&(!state.length||r[4]===state.length));
 function fixedNodes(eligible,sameSize){
  const present=new Set(sameSize.map(presentation));
  const inMaterial=new Set(eligible.map(presentation));
  const options=[...fixedPresentations,...extraPresentations.filter(x=>inMaterial.has(x))];
  return '<div class="pl-nav-buttons pl-fixed-presentations">'+options.map(o=>{
   const enabled=o==='Todos'||present.has(o),selected=(state.family||'Todos')===o;
   return `<button type="button" class="pl-nav-button ${selected?'is-selected':''}" data-pl-nav="family" data-value="${textSafe(o)}" aria-pressed="${selected?'true':'false'}"${enabled?'':' disabled aria-disabled="true" title="Sin productos en esta medida"'}><span>${textSafe(o)}</span></button>`;
  }).join('')+'</div>';
 }
 const nodes=(name,opts,active,attr)=>`<div class="pl-nav-buttons ${name==='Material'?'pl-nav-materials':''}">${opts.map(o=>`<button type="button" class="pl-nav-button ${active===o?'is-selected':''}" data-pl-nav="${attr}" data-value="${textSafe(o)}" aria-pressed="${active===o?'true':'false'}">${name==='Material'?`<span class="pl-icon">${SYMBOLS[o]||'🚰'}</span>`:''}<span>${textSafe(o)}</span>${name==='Material'?`<small>${count(ROWS.filter(r=>r[1]===o))} productos</small>`:''}</button>`).join('')}</div>`;
 function render(active){
  if(!panel)return;
  panel.hidden=!active;
  if(!active)return;
  // Keep a selected presentation only while it is available at the selected diameter.
  if(state.material!=='Fontanería'&&state.size&&state.family&&!sizedRows().some(r=>familyOf(r)===state.family))state.family='';
  // NAVARRO360_PLOMERIA_MENUS_SIEMPRE_VISIBLES_V1
  // Menús acumulados: las opciones anteriores permanecen visibles para poder cambiarlas.
  const steps=['Plomería',state.material,state.section,state.material==='Fontanería'?'':state.size,state.family,state.length].filter(Boolean);
  const base=`<div class="pl-head"><div><span class="pl-eyebrow">PLOMERÍA · NAVARRO 360</span><h3>Elige material, medida y presentación</h3><p>Todos los menús anteriores siguen visibles. Cambia cualquier selección sin empezar desde cero.</p></div><button class="pl-reset" type="button" data-pl-reset="1">↶ Limpiar selección</button></div>`;
  let body=base;
  if(state.material)body+=`<div class="pl-crumbs" aria-label="Ruta de plomería">${steps.map((x,i)=>`<span>${textSafe(x)}</span>${i<steps.length-1?'<b>›</b>':''}`).join('')}</div>`;
  const step=(num,title,buttons,ready)=>`<section class="pl-persist-step ${ready?'pl-step-ready':'pl-step-wait'}" aria-label="Paso ${num}: ${textSafe(title)}"><div class="pl-persist-heading"><span class="pl-step-number">${num}</span><h4 class="pl-step-title">${textSafe(title)}</h4>${ready?'<span class="pl-step-done">✓ Seleccionado</span>':''}</div>${buttons}</section>`;
  body+=step(1,'Material',nodes('Material',MATERIALS,state.material,'material'),!!state.material);
  if(state.material){
   const galvanized=state.material==='Galvanizado';
   if(galvanized){
    body+=step(2,'Conexiones o niples rectos',nodes('Tipo',['Conexiones','Niples rectos'],state.section,'section'),!!state.section);
   }
   if(state.material==='Fontanería'){
    const families=unique(available().filter(r=>r[1]==='Fontanería'&&offered(r)).map(r=>r[3])).sort((a,b)=>a.localeCompare(b,'es'));
    body+=step(2,'Tipo de artículo',nodes('Producto',families,state.family,'family'),!!state.family);
    if(state.family)body+=`<div class="pl-persist-summary" role="status"><strong>${count(exact())} productos</strong> · ${textSafe(state.family)}</div>`;
   }else if(!galvanized||state.section){
    const eligible=sectionRows();
    const sizes=orderedSizes(eligible.map(r=>r[2]));
    body+=step(galvanized?3:2,'Medida',nodes('Medida',sizes,state.size,'size'),!!state.size);
    if(state.size){
     // Los botones nunca se restringen a la opción ya elegida; se conservan las demás.
     const sameSize=sizedRows();
     if(galvanized&&state.section==='Niples rectos'){
      const lengths=unique(sameSize.map(r=>r[4]).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
      body+=step(4,'Presentación · longitud del niple',nodes('Longitud',lengths,state.length,'length'),!!state.length);
     }else{
      body+=step(galvanized?4:3,'Presentación / tipo de producto',fixedNodes(eligible,sameSize),true);
     }
     const matched=exact();
     body+=`<div class="pl-persist-summary" role="status"><strong>${count(matched)} productos</strong> en esta selección <span>· Puedes cambiar cualquier opción arriba</span></div>`;
    }
   }
  }
  if(body!==lastPanelMarkup||!panel.firstElementChild){panel.innerHTML=body;lastPanelMarkup=body;}
 }
 panel?.addEventListener('click',ev=>{
  const btn=ev.target.closest('button'); if(!btn||btn.disabled)return;
  if(btn.hasAttribute('data-pl-reset')){state={material:'',section:'',size:'',family:'',length:''};}
  else if(btn.hasAttribute('data-pl-back')){state.size='';state.family='';state.length='';}
  else if(btn.hasAttribute('data-pl-nav')){
   const key=btn.getAttribute('data-pl-nav'),v=btn.getAttribute('data-value');
   if(key==='material'){state={material:v,section:'',size:v==='Fontanería'?'General':'',family:'',length:''};}
   if(key==='section'){if(state.material!=='Galvanizado'||!['Conexiones','Niples rectos'].includes(v))return;state.section=v;state.size='';state.family='';state.length='';}
   if(key==='size'){state.size=v;state.length='';if(state.family&&!sizedRows().some(r=>familyOf(r)===state.family))state.family='';}
   if(key==='family')state.family=v==='Todos'?'':v;
   if(key==='length')state.length=state.length===v?'':v;
  }else return;
  onChange();
 });
 function products(){
  if(!state.material||!state.size||(state.material==='Galvanizado'&&!state.section)||(state.material==='Fontanería'&&!state.family))return [];
  if(state.material==='Galvanizado'&&state.section==='Niples rectos'&&!state.length)return [];
  return exact().map(r=>{
   const p=dictionary.get(String(r[0]));
   return {...p,display:p.name,cat:'Plomería',sub:[r[3],r[2],r[4]].filter(Boolean).join(' · '),img:NAVARRO_CPVC_FOTOS[String(r[0])]||NAVARRO_PVC_FOTOS_ESPECIALES[String(r[0])]||NAVARRO_PVC_FOTOS_TODAS[String(r[0])]||''};
  });
 }
 function title(){return state.material?(state.material+(state.section?' · '+state.section:'')+(state.size&&state.material!=='Fontanería'?' · '+state.size:'')):'Plomería · Elige material';}
 function intro(){if(!state.material)return 'Selecciona material para continuar';if(state.material==='Galvanizado'&&!state.section)return 'Selecciona conexiones o niples rectos';if(state.material==='Fontanería'&&!state.family)return 'Selecciona el tipo de artículo';if(!state.size)return 'Selecciona el diámetro';if(state.section==='Niples rectos'&&!state.length)return 'Selecciona la longitud';return 'Precios del catálogo local · sin sincronización con SIFO';}
 return {render,products,title,intro};
}
window.NAVARRO_CREATE_PLOMERIA=create;
})();

