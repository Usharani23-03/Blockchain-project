const prisma = require("../config/prisma");
const generateFileHash = require("../utils/hashGenerator");
const { verifyHashOnBlockchain } = require("../services/blockchainService");
const fs = require("fs");

// ================= Verify By File =================

exports.verifyByFile = async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF."
            });
        }

        const fileHash = generateFileHash(req.file.path);

        // Delete uploaded verification file
        if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        const blockchain = await verifyHashOnBlockchain(fileHash);

        const document = await prisma.document.findUnique({
            where: {
                fileHash
            }
        });

        if (!document || !blockchain.exists) {
            return res.status(404).json({
                verified: false,
                message: "Certificate not found."
            });
        }

        return res.status(200).json({
            verified: true,
            blockchainVerified: blockchain.exists,
            document
        });

    } catch (error) {

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }

};

// ================= Verify By Hash =================

exports.verifyByHash = async (req, res) => {

    try {

        let { fileHash } = req.body;

        if (!fileHash) {
            return res.status(400).json({
                message: "File hash is required."
            });
        }

        fileHash = fileHash.trim();

        const blockchain = await verifyHashOnBlockchain(fileHash);

        const document = await prisma.document.findUnique({
            where: {
                fileHash
            }
        });

        if (!document || !blockchain.exists) {
            return res.status(404).json({
                verified: false,
                message: "Certificate not found."
            });
        }

        return res.status(200).json({
            verified: true,
            blockchainVerified: blockchain.exists,
            document
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }

};