import sys, glob
from PIL import Image
v=sys.argv[1]; fs=sorted(glob.glob(f'{v}/preview/t*.jpg'))
ims=[Image.open(f).resize((270,480)) for f in fs]
s=Image.new('RGB',(270*8,480*((len(ims)+7)//8)),'white')
for i,im in enumerate(ims): s.paste(im,(270*(i%8),480*(i//8)))
s.save(f'{v}/sheet.jpg',quality=82); print(len(ims))
