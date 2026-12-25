// Geometry for the five key legends. Each path uses a 100-unit cap height.
function keyLegend(parent,word,color){
 const glyphs={
  '{':[64,'M56 112 L56 98 Q38 98 38 83 L38 71 Q38 54 25 50 Q38 46 38 29 L38 17 Q38 2 56 2 L56 -12 Q21 -12 21 17 L21 30 Q21 43 5 43 L5 57 Q21 57 21 70 L21 83 Q21 112 56 112 Z'],
  ';':[40,'M30 81 Q30 93 18 93 Q6 93 6 81 Q6 69 18 69 Q30 69 30 81 Z M19 41 Q33 41 33 26 Q33 8 11 -5 L4 4 Q16 13 16 18 Q6 20 6 29 Q6 41 19 41 Z'],
  f:[61,'M22 0 L22 59 L5 59 L5 73 L22 73 L22 80 Q22 105 48 105 L59 105 L59 90 L49 90 Q39 90 39 80 L39 73 L58 73 L58 59 L39 59 L39 0 Z'],
  n:[71,'M6 0 L6 73 L23 73 L23 64 Q30 75 44 75 Q66 75 66 49 L66 0 L48 0 L48 46 Q48 59 38 59 Q24 59 24 42 L24 0 Z'],
  E:[68,'M6 0 L6 100 L64 100 L64 84 L24 84 L24 59 L61 59 L61 43 L24 43 L24 16 L65 16 L65 0 Z'],
  t:[55,'M15 94 L33 94 L33 73 L52 73 L52 59 L33 59 L33 24 Q33 14 43 14 L52 14 L52 0 L39 0 Q15 0 15 23 L15 59 L2 59 L2 73 L15 73 Z'],
  e:[70,'M66 31 L22 31 Q23 13 42 13 Q54 13 63 18 L63 3 Q54 -2 40 -2 Q4 -2 4 36 Q4 75 37 75 Q66 75 66 40 Z','M22 44 L49 44 Q49 61 36 61 Q24 61 22 44 Z'],
  r:[54,'M7 0 L7 73 L24 73 L24 60 Q31 76 51 74 L51 56 Q25 59 25 35 L25 0 Z']
 }
 function trace(path,commands){
   const p=commands.match(/[MLQZ]|-?[0-9]+/g)
   for(let i=0;i<p.length;){
     const op=p[i++]
     if(op==='Z')path.closePath()
     else if(op==='Q')path.quadraticCurveTo(+p[i++],+p[i++],+p[i++],+p[i++])
     else path[op==='M'?'moveTo':'lineTo'](+p[i++],+p[i++])
   }
   return path
 }
 const group=new T.Group()
 let x=0
 for(const ch of word){
   const [width,outer,inner]=glyphs[ch==='}'?'{':ch]
   const faces=outer.split(/ (?=M)/).map(d=>trace(new T.Shape(),d))
   if(inner)faces[0].holes.push(trace(new T.Path(),inner))
   const geometry=new T.ShapeGeometry(faces,18)
   if(ch==='}')geometry.rotateZ(Math.PI).translate(width,100,0)
   mesh(group,geometry,basic(color),x,0,0)
   x+=width+6
 }
 const size=word==='Enter'?.00595:word==='fn'?.00555:.00735
 group.scale.setScalar(size)
 group.position.set(-(x-6)*size/2,-(word===';'?45:50)*size,.551)
 group.name=word
 parent.add(group)
}
