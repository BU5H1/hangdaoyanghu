from PIL import Image
im = Image.open('D:/dsh_work/养护系统复刻/_shots/channel-cards.png')
im.crop((250, 238, 560, 268)).resize((1240, 120)).save('D:/dsh_work/养护系统复刻/_shots/crop-code2.png')
print('saved')