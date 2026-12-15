import fs from "fs"
import multer from "multer"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uploadPath = path.join(__dirname, "../uploads")

if(!fs.existsSync(uploadPath)){
    fs.mkdirSync(uploadPath)
}

const storage = multer.diskStorage({
    destination:(req , file , cb) => {
        cb(null , uploadPath)
    },
    filename:(req , file , cb) => {
        cb(null , file.originalname)
    }
})

const fileFilter = (req , file , cb) => {
    if(file.mimetype === "application/pdf"){
        cb(null , true)
    } else {
        cb(new Error("Only PDF files are allowed") , false)
    }
}

export const upload = multer({
    storage,
    fileFilter,
    limits:{
        fileSize: 20*1024*1024
    }
})

