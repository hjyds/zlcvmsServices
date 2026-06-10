
export class HrsFile {
    static CombineResPath(udsCode, filePath, fileAlias) {
        return `/FileRoute?udsCode=${udsCode}&filePath=${filePath}&fileAlias=${fileAlias}`
    }

    static CombineResPathById(udsCode, fileId, storageTag, fileAlias) {
        if (storageTag) {
            return `/FileRoute?udsCode=${udsCode}&filePath=ServerFile/${storageTag}/${fileId}&fileAlias=${fileAlias}`
        }
        else {
            return `/FileRoute?udsCode=${udsCode}&filePath=ServerFile/${fileId}&fileAlias=${fileAlias}`
        }
    }

    static {
        window.HrsFile = HrsFile;
    }
}