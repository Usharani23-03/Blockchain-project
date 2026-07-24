const fs = require("fs");
const uploadToPinata = require("../services/pinataService");
const prisma = require("../config/prisma");
const generateSHA512 = require("../utils/hashGenerator");

const uploadFile = async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded"
            });
        }

        const {
            studentName,
            certificateName,
            issuerName
        } = req.body;

        const sha512Hash = generateSHA512(req.file.path);

        const existingCertificate = await prisma.document.findFirst({
            where: {
                sha512Hash
            }
        });

        if (existingCertificate) {

            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Certificate already exists."
            });

        }

        const result = await uploadToPinata(
            req.file.path,
            req.file.originalname
        );

        const certificate = await prisma.document.create({
            data: {
                title: certificateName,
                certificateType: certificateName,
                description: null,
                fileName: req.file.filename,
                fileHash: sha512Hash,
                issuedBy: issuerName,
                issueDate: new Date(),
                ipfsHash: result.IpfsHash,
                sha512Hash,
                userId: req.user.id
            }
        });

        fs.unlinkSync(req.file.path);

        res.status(200).json({
            message: "Certificate uploaded successfully",
            certificate
        });

    } catch (error) {

        console.log(error);

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            message: "Upload failed",
            error: error.message
        });

    }
};

module.exports = { uploadFile };