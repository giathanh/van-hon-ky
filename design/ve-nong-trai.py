# Draws the farm art (crops, animals, products) into src/client/farm: python3 design/ve-nong-trai.py
from pathlib import Path
O=str(Path(__file__).resolve().parent.parent/'src/client/farm')+'/'
K='#2b1a10'
def svg(name,w,h,body,defs=''):
    open(O+name+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" stroke-linejoin="round" stroke-linecap="round">'
      +(f'<defs>{defs}</defs>' if defs else '')+body+'</svg>\n')
# every crop sheet: 6 plants, back row first, foot points
FEET=[(48,72),(100,72),(152,72),(36,128),(92,128),(148,128)]
def crop(name,plant,h=140):
    body=''.join(f'<ellipse cx="{x}" cy="{y}" rx="17" ry="5" fill="#1a0d06" opacity=".45"/><use href="#p" transform="translate({x} {y}) scale({-1 if i%2 else 1} 1)"/>' for i,(x,y) in enumerate(FEET))
    svg(name,190,h,body,f'<g id="p" stroke="{K}" stroke-width="2.4">{plant}</g>')
leaf=lambda d,c:f'<path d="{d}" fill="{c}"/>'
crop('mam',leaf('M0 0C-2-10-14-14-17-20C-6-22 1-14 0 0Z','#6fbf3a')+leaf('M0 0C1-10 10-18 17-22C18-12 10-3 0 0Z','#93d94e'))
# cabbage
crop('rau-lon',leaf('M0 0C-20-2-22-16-18-24C-8-22 0-14 0 0Z','#3f8f35')+leaf('M0 0C20-2 22-16 18-24C8-22 0-14 0 0Z','#57ad3f')+leaf('M0 1C-9-10-7-24 0-32C8-24 9-10 0 1Z','#8bd353'))
crop('rau-chin',leaf('M0 2C-26 4-32-14-24-26C-12-26-2-14 0 2Z','#2f7d35')+leaf('M0 2C26 4 32-14 24-26C12-26 2-14 0 2Z','#3f9440')
 +leaf('M-15-4C-24-20-14-38 0-38C15-38 24-20 15-4C8 4-8 4-15-4Z','#8fd65a')+leaf('M-9-6C-13-18-8-29 1-30C-3-20-3-12-9-6Z','#c4ee8c')
 +'<path d="M0 0C1-12 5-22 12-29M0-2C4-8 11-12 17-13" fill="none" stroke="#4f9a38" stroke-width="2"/>')
# carrot
fern='<path d="M0-2C-3-14-12-20-18-22M0-2C-1-18-5-28-9-33M0-2C0-18 1-30 2-38M0-2C2-16 8-26 12-31M0-2C4-12 13-18 19-20" fill="none" stroke-width="7.5"/><path d="M0-2C-3-14-12-20-18-22M0-2C-1-18-5-28-9-33M0-2C0-18 1-30 2-38M0-2C2-16 8-26 12-31M0-2C4-12 13-18 19-20" fill="none" stroke="#5cb53c" stroke-width="3.8"/>'
crop('carot-lon',f'<g transform="scale(.8)">{fern}</g>')
crop('carot-chin',f'<g transform="translate(0 -10)">{fern}</g>'+'<path d="M-12-9C-12-17 12-17 12-9C11 0 6 5 0 6C-6 5-11 0-12-9Z" fill="#f0812a"/><path d="M-7-10C-6-13-2-14 1-14" fill="none" stroke="#ffc07a" stroke-width="3"/><path d="M-9-3H-3M4 0H8" stroke="#b9530f" stroke-width="2"/>')
# rice
def rice(c,c2,ear):
    s=''
    for d in ['M0 0C-4-18-14-32-24-36','M0 0C-2-22-7-40-13-48','M0 0C1-22 1-42 1-54','M0 0C3-22 9-38 15-46','M0 0C5-16 15-28 25-33']:
        s+=f'<path d="{d}" fill="none" stroke-width="6.4"/>'
    for d in ['M0 0C-4-18-14-32-24-36','M0 0C-2-22-7-40-13-48','M0 0C1-22 1-42 1-54','M0 0C3-22 9-38 15-46','M0 0C5-16 15-28 25-33']:
        s+=f'<path d="{d}" fill="none" stroke="{c}" stroke-width="3"/>'
    if ear:
        for x,y,a in [(-25,-33,-55),(-15,-47,-25),(2,-54,8),(17,-45,32),(27,-30,62)]:
            s+=f'<g transform="translate({x} {y}) rotate({a})" stroke-width="1.8"><ellipse rx="5.5" ry="11" fill="{c2}"/><path d="M-4-3L0 0L4-3M-4 3L0 6L4 3" fill="none" stroke="#9a6612" stroke-width="1.6"/></g>'
    return s
crop('lua-lon',f'<g transform="scale(.8)">{rice("#79c943","",0)}</g>'); crop('lua-chin',f'<g transform="scale(.92)">{rice("#c9b23a","#ffd24f",1)}</g>')
# corn
def corn(cob):
    s='<path d="M-3 0L-2-58H3L4 0Z" fill="#5b9c33"/>'
    s+=leaf('M0-14C-14-34-26-32-31-18C-22-24-12-16 0-8Z','#3f8f35')+leaf('M0-24C14-46 27-43 31-28C22-34 11-26 0-17Z','#64b742')+leaf('M0-38C-12-60-23-58-27-46C-18-50-9-42 0-31Z','#57ad3f')
    if cob:
        s+='<path d="M0-58L-7-70M0-58L0-73M0-58L8-69" stroke="#d9a441" stroke-width="3.4"/>'
        for x,y,a in [(8,-28,22),(-8,-20,-24)]:
            s+=f'<g transform="translate({x} {y}) rotate({a})"><ellipse rx="7.5" ry="14" fill="#ffcf3a"/><path d="M-3-10V8M2-11V8M-6-4H6M-6 2H6" stroke="#d08a14" stroke-width="1.4"/><path d="M-8 1C-9 12-4 16 0 17C5 16 9 12 8 1C4 8-4 8-8 1Z" fill="#86c94c"/></g>'
    return s
FEET=[(48,80),(100,80),(152,80),(36,136),(92,136),(148,136)]
crop('bap-lon',f'<g transform="scale(.72)">{corn(0)}</g>',148); crop('bap-chin',corn(1),148)
# animals, facing right
sh=lambda cx,cy,rx:f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="7" fill="#0d1a08" opacity=".35"/>'
g=lambda s,w=3:f'<g stroke="{K}" stroke-width="{w}">{s}</g>'
svg('heo',140,104,sh(68,96,48)+g(
 '<path d="M20 46C8 44 6 32 14 30C20 30 18 38 12 37" fill="none" stroke-width="7"/><path d="M20 46C8 44 6 32 14 30C20 30 18 38 12 37" fill="none" stroke="#f08fa0" stroke-width="3"/>'
 '<path d="M34 70V94H46V72M82 72V94H94V70" fill="#d9778c"/>'
 '<path d="M18 52C18 28 42 18 66 20C92 20 108 34 108 54C108 74 90 82 64 82C36 82 18 74 18 52Z" fill="#f6a5b3"/>'
 '<path d="M26 66V95H39V72M72 74V95H85V72" fill="#f6a5b3"/><path d="M27 88H38V94H27ZM73 88H84V94H73Z" fill="#7a3f45" stroke-width="2"/>'
 '<path d="M88 26C86 12 92 8 98 10C104 14 104 22 102 30Z" fill="#e98598"/>'
 '<path d="M82 46C82 30 96 22 110 26C124 29 130 40 128 52C126 66 114 72 102 70C90 68 82 60 82 46Z" fill="#fbb8c4"/>'
 '<path d="M110 26C112 12 120 12 124 18C126 24 122 30 118 32Z" fill="#f08fa0"/>'
 '<ellipse cx="124" cy="52" rx="11" ry="9.5" fill="#ee8da0"/>')
 +'<path d="M30 40C40 28 56 25 72 26" fill="none" stroke="#ffd3da" stroke-width="5"/><circle cx="121" cy="52" r="2.3" fill="#7a2f40"/><circle cx="129" cy="52" r="2.3" fill="#7a2f40"/><circle cx="106" cy="42" r="4" fill="#20100c"/><circle cx="107.500" cy="40.500" r="1.400" fill="#fff"/><path d="M104 63C109 67 114 66 117 64" fill="none" stroke="#7a2f40" stroke-width="2.4"/><ellipse cx="99" cy="54" rx="5" ry="3" fill="#ff8199" opacity=".6"/>')
svg('bo',200,156,sh(94,147,68)+g(
 '<path d="M24 50C10 56 14 84 12 100" fill="none" stroke-width="8"/><path d="M24 50C10 56 14 84 12 100" fill="none" stroke="#efe6d6" stroke-width="3.500"/><path d="M12 96C4 104 6 114 12 118C18 114 18 104 12 96Z" fill="#4a2a1a"/>'
 '<path d="M48 98V144H62V100M120 98V144H134V98" fill="#cfc3b0"/>'
 '<path d="M22 58C22 40 40 34 66 36C96 38 124 32 140 42C152 52 150 84 140 98C126 112 52 112 34 102C22 94 22 76 22 58Z" fill="#fbf4e8"/>'
 '<path d="M76 108C76 122 100 122 102 108Z" fill="#f3a6ae"/>'
 '<path d="M30 92V146H46V104M104 104V146H120V100" fill="#fbf4e8"/><path d="M31 136H45V145H31ZM105 136H119V145H105ZM49 137H61V143H49ZM122 137H133V143H122Z" fill="#3a241a" stroke-width="2"/>')
 +'<path d="M42 38C40 58 52 70 66 66C82 62 82 46 74 37ZM96 37C92 54 104 62 116 56C124 50 122 42 120 36ZM60 108C56 92 74 84 86 92C96 98 94 108 90 109ZM24 74C34 74 38 86 32 98C24 92 23 84 24 74Z" fill="#6b3d22"/>'
 +g('<path d="M138 34C130 20 134 12 140 10C140 20 146 24 152 28ZM168 28C174 24 178 18 178 10C186 14 186 26 176 36Z" fill="#e8d6a4"/>'
 '<path d="M136 38C120 30 114 38 116 44C122 52 132 50 138 48ZM176 40C190 32 198 38 196 46C190 54 182 52 176 50Z" fill="#6b3d22"/>'
 '<path d="M134 44C134 28 146 24 157 24C170 24 180 30 180 46C180 58 176 66 176 76C176 88 168 94 157 94C146 94 140 88 139 76C138 64 134 58 134 44Z" fill="#fbf4e8"/>'
 '<path d="M137 74C140 66 176 66 178 74C182 88 170 97 158 97C146 97 134 88 137 74Z" fill="#f3b3b3"/>'
 '<path d="M136 84C130 96 142 104 156 104" fill="none" stroke="#b23a2e" stroke-width="6"/><path d="M146 100H164L167 116H143Z" fill="#e3b23c"/>')
 +'<path d="M150 25H166C164 40 162 52 157 60C152 52 150 40 150 25Z" fill="#6b3d22"/><ellipse cx="149" cy="80" rx="3" ry="4" fill="#7a3030"/><ellipse cx="167" cy="80" rx="3" ry="4" fill="#7a3030"/><circle cx="146" cy="52" r="4.600" fill="#20100c"/><circle cx="170" cy="52" r="4.600" fill="#20100c"/><circle cx="147.600" cy="50.300" r="1.600" fill="#fff"/><circle cx="171.600" cy="50.300" r="1.600" fill="#fff"/>')
svg('de',150,136,sh(68,128,46)+g(
 '<path d="M22 54C10 48 10 36 16 32C22 38 28 42 32 50Z" fill="#efe9dc"/>'
 '<path d="M42 88V124H52V90M84 88V124H94V88" fill="#c5bca9"/>'
 '<path d="M20 62C20 46 36 44 56 46C78 48 92 40 102 50C110 62 104 84 94 92C80 100 44 100 32 92C22 86 20 74 20 62Z" fill="#f4efe4"/>'
 '<path d="M28 82V126H40V92M72 92V126H84V88" fill="#f4efe4"/><path d="M29 117H39V125H29ZM73 117H83V125H73ZM43 118H51V123H43ZM85 118H93V123H85Z" fill="#3a2a22" stroke-width="2"/>'
 '<path d="M84 60C86 44 92 34 100 28L120 48C114 62 106 74 96 80Z" fill="#f4efe4"/>'
 '<path d="M98 26C92 10 78 6 70 14C82 12 88 20 90 32ZM108 22C106 8 94 0 86 4C96 6 98 16 100 26Z" fill="#b99a62"/>'
 '<path d="M96 36C84 34 76 40 76 48C84 52 94 48 100 44Z" fill="#cbbfa8"/>'
 '<path d="M96 34C100 22 114 20 122 28C130 36 142 42 142 50C141 58 130 60 120 58C106 58 94 48 96 34Z" fill="#fbf8f0"/>'
 '<path d="M116 58C114 68 118 76 122 80C126 74 128 66 126 58Z" fill="#dcd3c0"/>'
 '<path d="M88 66C94 74 104 74 110 66" fill="none" stroke="#2e6e8e" stroke-width="5"/><circle cx="101" cy="77" r="6" fill="#e3b23c"/>')
 +'<path d="M34 60C40 54 48 56 50 62M56 66C62 60 70 62 72 68M38 78C44 72 52 74 54 80M66 80C72 76 78 78 80 82" fill="none" stroke="#cfc6b4" stroke-width="3"/><circle cx="116" cy="38" r="3.800" fill="#20100c"/><circle cx="117.300" cy="36.700" r="1.300" fill="#fff"/><path d="M137 47L133 49M128 55C132 56 136 55 138 53" fill="none" stroke="#6b4a3a" stroke-width="2.200"/>')
# products
def milk(name,lab,mark):
    svg(name,96,96,g('<path d="M34 10H62V22C62 30 74 34 74 48V80C74 88 70 90 64 90H32C26 90 22 88 22 80V48C22 34 34 30 34 22Z" fill="#d9ecf2"/><path d="M24 50C36 46 58 54 72 48V80C72 86 69 88 64 88H32C27 88 24 86 24 80Z" fill="#fffdf6" stroke-width="2"/>'
     f'<rect x="32" y="5" width="32" height="12" rx="3" fill="{lab}"/><circle cx="48" cy="68" r="12" fill="{lab}"/>')+mark+'<path d="M30 44V74" stroke="#fff" stroke-width="4" opacity=".8"/>')
milk('sua-bo','#8a4f2a','<path d="M42 62L45 66H51L54 62M45 70H51" fill="none" stroke="#fff" stroke-width="2.600"/>')
milk('sua-de','#2e6e8e','<path d="M43 62C41 66 45 69 48 69C51 69 55 66 53 62M48 69V75" fill="none" stroke="#fff" stroke-width="2.600"/>')
svg('thit-heo',96,96,g('<path d="M10 52C8 30 26 14 50 14C74 14 90 28 88 48C86 70 66 84 44 82C24 80 12 70 10 52Z" fill="#f9d3cb"/><path d="M18 50C18 34 32 22 50 22C68 22 81 32 80 47C78 64 62 75 45 74C29 73 18 64 18 50Z" fill="#e0606a" stroke-width="2"/><circle cx="40" cy="44" r="9" fill="#fff4e4"/>')+'<circle cx="40" cy="44" r="4" fill="#e9b9a0"/><path d="M56 34C66 38 70 46 68 56M34 62C44 68 54 66 60 60" fill="none" stroke="#f9c0bb" stroke-width="4"/>')
one=lambda f,b:svg(f,96,96,g(b))
one('i-rau','<g transform="translate(48 76) scale(1.6)" stroke-width="2">'+leaf('M0 2C-26 4-32-14-24-26C-12-26-2-14 0 2Z','#2f7d35')+leaf('M0 2C26 4 32-14 24-26C12-26 2-14 0 2Z','#3f9440')+leaf('M-15-4C-24-20-14-38 0-38C15-38 24-20 15-4C8 4-8 4-15-4Z','#8fd65a')+leaf('M-9-6C-13-18-8-29 1-30C-3-20-3-12-9-6Z','#c4ee8c')+'</g>')
one('i-carot','<g transform="rotate(35 48 48)"><path d="M48 30C42 18 32 14 28 6M48 30C46 16 46 10 48 2M48 30C54 18 62 14 68 6" fill="none" stroke-width="9"/><path d="M48 30C42 18 32 14 28 6M48 30C46 16 46 10 48 2M48 30C54 18 62 14 68 6" fill="none" stroke="#5cb53c" stroke-width="5"/><path d="M32 38C32 26 64 26 64 38C64 58 54 80 48 92C42 80 32 58 32 38Z" fill="#f0812a"/><path d="M36 46H46M50 56H59M42 66H49" stroke="#b9530f" stroke-width="3"/></g>')
one('i-lua','<g transform="translate(47 90) scale(1.25)">'+rice('#c9b23a','#ffd24f',1)+'</g>')
one('i-bap','<g transform="rotate(28 48 48)"><ellipse cx="48" cy="42" rx="17" ry="35" fill="#ffcf3a"/><path d="M40 14V60M48 9V62M56 14V60M33 28H63M31 40H65M32 52H64" stroke="#d08a14" stroke-width="2"/><path d="M28 42C22 70 36 90 48 92C60 90 74 70 68 42C62 62 54 68 48 70C42 68 34 62 28 42Z" fill="#6cbb43"/><path d="M48 70V90" stroke="#3f8f35"/></g>')
svg('coc',44,72,g('<path d="M14 10L22 3L30 10V68H14Z" fill="#a0683a"/>',2.6)+'<path d="M19 14V62" stroke="#c98d55" stroke-width="3"/><path d="M26 22V50" stroke="#6b3f1f" stroke-width="2"/>')
