const connectFabric = require("../fabric/connection");

// Store certificate on blockchain
exports.storeHashOnBlockchain = async (
    certificateId,
    studentName,
    registerNo,
    degree,
    issuer,
    fileHash,
    ipfsCID
) => {

    try {

        const contract = await connectFabric();

        await contract.submitTransaction(
            "CreateCertificate",
            certificateId,
            studentName,
            registerNo,
            degree,
            issuer,
            fileHash,
            ipfsCID
        );

        return {
            success: true,
            transactionId: "SUCCESS",
            hash: fileHash
        };

    } catch (error) {

        return {
            success: false,
            error: error.message
        };

    }

};


// Verify certificate from blockchain
exports.verifyHashOnBlockchain = async (
    certificateId,
    fileHash
) => {

    try {

        const contract = await connectFabric();

        const result = await contract.evaluateTransaction(
            "VerifyCertificate",
            certificateId,
            fileHash
        );

        return {
            exists: result.toString() === "true"
        };

    } catch (error) {

        return {
            exists: false,
            error: error.message
        };

    }

};