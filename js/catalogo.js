// Las claves coinciden con PRODUCT_PRICES en js/server.js.
const storeCatalog = [
  {
    "id": 0,
    "key": "Notebook Gamer ASUS TUF Gaming F15",
    "price": 1250000,
    "image": "multimedia/D_NQ_NP_687936-MLU74154673653_012024-O.webp",
    "spec": "FX506LHB-HN324W i5 16GB 512GB GTX1650"
  },
  {
    "id": 1,
    "key": "Notebook Msi Modern",
    "price": 980000,
    "image": "multimedia/D_NQ_NP_859368-MLU73129007714_122023-O.webp",
    "spec": "Ryzen 7 7730u 16gb Ssd512 14puLG 1,4kg Color Gris Oscuro"
  },
  {
    "id": 2,
    "key": "Notebook Gamer Bangho",
    "price": 1150000,
    "image": "multimedia/D_NQ_NP_983212-MLU71597013012_092023-O.webp",
    "spec": "15,6 144hz I5 Ssd 1tb 16gb Rtx 3050 Color Negro Windows 11 Pro"
  },
  {
    "id": 3,
    "key": "Notebook Asus X515EA",
    "price": 720000,
    "image": "multimedia/D_NQ_NP_896707-MLU72639043601_112023-Oasus.webp",
    "spec": "15.6\", Intel Core i5 1135G7 8GB de RAM 256GB SSD, Intel Iris Xe Graphics G7 80EUs 1920x1080px FreeDOS"
  },
  {
    "id": 4,
    "key": "Notebook Samsung Galaxy Np750 Book3",
    "price": 1350000,
    "image": "multimedia/D_NQ_NP_624136-MLU72675207276_112023-Osamsung.webp",
    "spec": "15.6, procesador I7 Intel I7, 16gb 512gb 10 nucleo"
  },
  {
    "id": 5,
    "key": "Notebook Gigabyte G5",
    "price": 1490000,
    "image": "multimedia/D_NQ_NP_695461-MLA74054525879_012024-O.webp",
    "spec": "Core I7 12th 16gb Ram 512gb Rtx 4060 windoss 11 Home Edition"
  },
  {
    "id": 6,
    "key": "Notebook Hp 255 G9",
    "price": 690000,
    "image": "multimedia/D_NQ_NP_697062-MLU72530215861_102023-Ohp.webp",
    "spec": "Ryzen 5 5625u 8gb Ssd 256gb 15.6 W11h Ct Color Gris ceniza"
  },
  {
    "id": 7,
    "key": "Notebook Lenovo Lenovo V15",
    "price": 850000,
    "image": "multimedia/D_NQ_NP_607584-MLA73458934791_122023-Olenovo.webp",
    "spec": "Intel Core i5 1235U 16GB de RAM 512GB SSD, Intel Iris Xe Graphics 60 Hz 1920x1080px Windows 10"
  },
  {
    "id": 8,
    "key": "Apple Macbook Pro A1990",
    "price": 1680000,
    "image": "multimedia/D_NQ_NP_833647-MLA74296786036_022024-Oapple.webp",
    "spec": "15.4 Core I7 8va 512gb Ssd M.2 16gb"
  }
]
const storeSpecs = [
 ['ASUS TUF Gaming F15','Gaming','Intel Core i5',16,512,'15,6'],
 ['MSI Modern','Trabajo','AMD Ryzen 7',16,512,'14'],
 ['Banghó Gamer','Gaming','Intel Core i5',16,1024,'15,6'],
 ['ASUS X515EA','Estudio','Intel Core i5',8,256,'15,6'],
 ['Samsung Galaxy Book3','Trabajo','Intel Core i7',16,512,'15,6'],
 ['Gigabyte G5','Gaming','Intel Core i7',16,512,'15,6'],
 ['HP 255 G9','Estudio','AMD Ryzen 5',8,256,'15,6'],
 ['Lenovo V15','Trabajo','Intel Core i5',16,512,'15,6'],
 ['Apple MacBook Pro A1990','Trabajo','Intel Core i7',16,512,'15,4']
]
const products=storeCatalog.map((entry,id)=>{
 const [name,uso,cpu,ram,ssd,size]=storeSpecs[id]
 return {...entry,name,uso,cpu,ram,ssd,size,a:'#9956ff',b:'#44efff'}
})
