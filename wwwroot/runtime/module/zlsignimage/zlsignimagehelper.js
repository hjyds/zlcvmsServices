export class EyeSignImageData {
    static baseIamgeUrl = "/eyeSignImages";

    static _partData = [

        {
            name: "视网膜",
            imgs: [
                { name: "伴有后卷边的马蹄裂孔", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/伴有后卷边的马蹄裂孔.png` },
                { name: "伴有萎缩性原型裂孔的网格样变性", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/伴有萎缩性原型裂孔的网格样变性.png` },
                { name: "被电凝瘢痕围绕的放射巩膜扣压脊", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/被电凝瘢痕围绕的放射巩膜扣压脊.png` },
                { name: "被激光瘢痕围绕的裂孔", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/被激光瘢痕围绕的裂孔.png` },
                { name: "被激光瘢痕围绕的裂孔2", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/被激光瘢痕围绕的裂孔2.png` },
                { name: "玻璃膜疣", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/玻璃膜疣.png` },
                { name: "放射状视网膜皱褶", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/放射状视网膜皱褶.png` },
                { name: "格子样变", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/格子样变.png` },
                { name: "固定皱褶", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/固定皱褶.png` },
                { name: "马蹄裂孔", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/马蹄裂孔.png` },
                { name: "渗出", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/渗出.png` },
                { name: "视网膜变薄区", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/视网膜变薄区.png` },
                { name: "视网膜出血", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/视网膜出血.png` },
                { name: "视网膜裂变", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/视网膜裂变.png` },
                { name: "视网膜前出血", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/视网膜前出血.png` },
                { name: "视网膜脱离", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/视网膜脱离.png` },
                { name: "视网膜萎缩", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/视网膜萎缩.png` },
                { name: "网格样变性", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/网格样变性.png` },
                { name: "萎缩", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/萎缩.png` },
                { name: "有盖的裂孔", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/有盖的裂孔.png` },
                { name: "圆形裂孔", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/圆形裂孔.png` },
                { name: "周边部囊样改变", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/周边部囊样改变.png` },
                { name: "周边部囊样改变2", url: `${EyeSignImageData.baseIamgeUrl}/视网膜/周边部囊样改变2.png` },
            ],
            specailArea: false
        },
        {
            "name": "玻璃体",
            imgs: [
                { name: "玻璃体混浊", url: `${EyeSignImageData.baseIamgeUrl}/玻璃体/玻璃体混浊.png` },
                { name: "玻璃体混浊2", url: `${EyeSignImageData.baseIamgeUrl}/玻璃体/玻璃体混浊2.png` },
            ],
            specailArea: false
        },
        {
            "name": "黄斑",
            imgs: [
                { name: "黄斑疤痕", url: `${EyeSignImageData.baseIamgeUrl}/黄斑/黄斑疤痕.png` },
                { name: "黄斑囊肿", url: `${EyeSignImageData.baseIamgeUrl}/黄斑/黄斑囊肿.png` },
                { name: "黄斑前膜", url: `${EyeSignImageData.baseIamgeUrl}/黄斑/黄斑前膜.png` },
            ],
            specailArea: true, // 是否特殊区域
            specailAreaOption: {
                positon: {
                    "width": "150px",
                    "height": "98px",
                    "top": "200px",
                    "background-color": "#469ddd8a",
                    "left": "146px",
                    "border-radius": "50%",

                }
            }
        }
    ]

    static _baseMap = [
        {
            name: "左眼视盘图",
            url: `${EyeSignImageData.baseIamgeUrl}/底图/左眼.png`,
            direction: "left"
        },
        {
            name: "右眼视盘图",
            url: `${EyeSignImageData.baseIamgeUrl}/底图/右眼.png`,
            direction: "right"
        }
    ]

    static _eyeDirection = [
        {
            name: "左眼OS",
            url: `${EyeSignImageData.baseIamgeUrl}/眼侧/左眼.png`,
            direction: "left"
        },
        {
            name: "右眼OD",
            url: `${EyeSignImageData.baseIamgeUrl}/眼侧/右眼.png`,
            direction: "right"
        }
    ]
}

export class EyeSignImageHelper {
    static async extractStylesWithBase64(html) {
        // 创建临时DOM元素
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;

        // 获取所有带有style属性的元素
        const styledElements = tempDiv.querySelectorAll('[style]');
        const result = [];

        for (const element of styledElements) {
            const styleStr = element.getAttribute('style');
            const styleObj = {};

            // 解析style字符串为对象
            styleStr.split(';').forEach(declaration => {
                let info = declaration.split(":");
                const [property, value] = declaration.includes("background-image") ? [info[0], declaration.replace("background-image:", "")] : info.map(s => s.trim());
                if (property && value) {
                    styleObj[property] = value;
                }
            });

            //// 处理background-image
            //if (styleObj['background-image']) {
            //    const urlMatch = styleObj['background-image'].match(/url$['"]?(.*?)['"]?$/);
            //    if (urlMatch && urlMatch[1]) {
            //        const imageUrl = urlMatch[1];
            //        try {
            //            // 将图片URL转换为base64
            //            const base64 = await urlToBase64(imageUrl);
            //            // 存储原始URL以便还原
            //            styleObj['_originalBackgroundImage'] = imageUrl;
            //            styleObj['background-image'] = `url(${base64})`;
            //        } catch (error) {
            //            console.error('转换图片为base64失败:', error);
            //        }
            //    }
            //}

            result.push({
                element: element.outerHTML,
                styles: styleObj
            });
        }

        return result;
    }

    static urlToBase64(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                resolve(canvas.toDataURL('image/png'));
            };
            img.onerror = () => reject(new Error('图片加载失败'));
            img.src = url.includes('data:') ? url : `${url}?${Date.now()}`; // 避免缓存
        });
    }

    static restoreStyles(stylesArray) {
        const tempDiv = document.createElement('div');

        stylesArray.forEach(item => {
            const element = document.createElement('div');
            element.innerHTML = item.element;
            const styledElement = element.firstChild;

            let styleStr = '';
            for (const [property, value] of Object.entries(item.styles)) {
                // 跳过内部使用的属性
                if (property.startsWith('_')) continue;

                // 还原background-image
                if (property === 'background-image' && item.styles['_originalBackgroundImage']) {
                    styleStr += `background-image: url("${item.styles['_originalBackgroundImage']}"); `;
                } else {
                    styleStr += `${property}: ${value}; `;
                }
            }

            styledElement.setAttribute('style', styleStr.trim());
            tempDiv.appendChild(styledElement);
        });

        return tempDiv.innerHTML;
    }

    /**
     * 图片转为base64
     * @param {any} container
     * @returns
    */
    static async imagetoBase64(container) {
        return html2canvas(container).then(canvas => {
            var img = canvas.toDataURL('image/png');
            return img;
        });
    }

    /**
     * 流转换为图片下载
     * @param {any} blob
     * @param {any} fileName
     */
    static downloadImageBlob(blob, fileName = "data-image.png") {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    }

    /**
     * 生成函数
     * @param {any} imageBase64
     * @param {any} jsonData
     * @returns
     */
    static async generatePNGWithMetadata(imageBase64, jsonData) {
        // 1. 创建图像对象
        const img = new Image();
        await new Promise((resolve) => {
            img.onload = resolve;
            img.src = imageBase64;
        });

        // 2. 绘制到Canvas
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        // 3. 获取PNG二进制数据
        const pngBlob = await new Promise(resolve =>
            canvas.toBlob(blob => resolve(blob), 'image/png')
        );
        const pngBuffer = await pngBlob.arrayBuffer();
        const pngData = new Uint8Array(pngBuffer);

        // 4. 创建元数据块 (tEXt chunk)
        const jsonStr = JSON.stringify(jsonData);
        const keyword = "customMetadata"; // 自定义关键字
        const textData = `${keyword}\0${jsonStr}`; // tEXt格式：关键字 + \0 + 文本

        // 5. 构建tEXt块结构
        const textChunk = EyeSignImageHelper.createTextChunk(textData);

        // 6. 插入元数据块到PNG文件
        return EyeSignImageHelper.insertChunkToPNG(pngData, textChunk);
    }

    /**
     * 解析函数
     * @param {any} imageUrl
     * @returns
     */
    static async parseSignIamgeFromUrl(imageUrl) {
        try {
            // 1. 通过fetch获取图片Blob
            const response = await fetch(imageUrl);
            if (!response.ok) throw new Error('下载失败: ' + response.status);
            const blob = await response.blob(); // 转换为Blob对象

            // 2. 调用parsePNGMetadata
            const { base64, data } = await EyeSignImageHelper.parsePNGMetadata(blob);

            return { base64, data };
        } catch (error) {
            console.error('处理失败:', error);
        }
    }

    static async parsePNGMetadata(pngBlob) {
        const buffer = await pngBlob.arrayBuffer();
        const pngData = new Uint8Array(buffer);

        // 1. 提取元数据
        const jsonData = EyeSignImageHelper.extractTextChunk(pngData, "customMetadata");

        // 2. 获取图像Base64
        const base64 = await EyeSignImageHelper.getImageBase64(pngData);

        return { base64, data: jsonData };
    }

    // ====================== 核心工具函数 ======================
    // 创建tEXt块
    static createTextChunk(textData) {
        const encoder = new TextEncoder();
        const data = encoder.encode(textData);

        // tEXt块结构: [长度(4B)] + [类型(4B)] + [数据] + [CRC(4B)]
        const chunk = new Uint8Array(12 + data.length);
        const dataView = new DataView(chunk.buffer);

        // 设置数据长度 (大端序)
        dataView.setUint32(0, data.length, false);

        // 设置块类型: tEXt (0x74, 0x45, 0x58, 0x74)
        chunk[4] = 0x74; // 't'
        chunk[5] = 0x45; // 'E'
        chunk[6] = 0x58; // 'X'
        chunk[7] = 0x74; // 't'

        // 填充数据
        chunk.set(data, 8);

        // 计算CRC (块类型+数据)
        const crcData = chunk.slice(4, 8 + data.length);
        const crc = EyeSignImageHelper.calculateCRC(crcData);
        dataView.setUint32(8 + data.length, crc, false);

        return chunk;
    }

    // 插入块到PNG文件
    static insertChunkToPNG(pngData, newChunk) {
        // PNG文件头后开始查找 (跳过8字节文件头)
        let offset = 8;
        let foundIDAT = false;
        const newPNG = [];

        // 添加文件头
        newPNG.push(pngData.slice(0, 8));

        // 遍历所有数据块
        while (offset < pngData.length) {
            const dataView = new DataView(pngData.buffer, offset);
            const length = dataView.getUint32(0, false);
            const type = String.fromCharCode(...pngData.slice(offset + 4, offset + 8));

            // 块结束位置
            const chunkEnd = offset + 12 + length;

            // 在第一个IDAT块前插入元数据
            if (type === 'IDAT' && !foundIDAT) {
                newPNG.push(newChunk);
                foundIDAT = true;
            }

            // 添加当前块
            newPNG.push(pngData.slice(offset, chunkEnd));
            offset = chunkEnd;
        }

        // 合并所有块
        const totalLength = newPNG.reduce((sum, arr) => sum + arr.length, 0);
        const result = new Uint8Array(totalLength);
        let position = 0;

        newPNG.forEach(chunk => {
            result.set(chunk, position);
            position += chunk.length;
        });

        return new Blob([result], { type: 'image/png' });
    }

    // 从PNG提取元数据
    static extractTextChunk(pngData, keyword) {
        let offset = 8; // 跳过文件头

        while (offset < pngData.length) {
            const dataView = new DataView(pngData.buffer, offset);
            const length = dataView.getUint32(0, false);
            const type = String.fromCharCode(...pngData.slice(offset + 4, offset + 8));

            if (type === 'tEXt') {
                const chunkData = pngData.slice(offset + 8, offset + 8 + length);
                const decoder = new TextDecoder();
                const text = decoder.decode(chunkData);
                const [key, value] = text.split('\0');

                if (key === keyword) {
                    try {
                        return JSON.parse(value);
                    } catch (e) {
                        console.error('JSON解析错误:', e);
                        return null;
                    }
                }
            }

            // 移动到下一个块
            offset += 12 + length;
        }
        return null;
    }

    // 从二进制数据获取Base64
    static getImageBase64(pngData) {
        return new Promise((resolve) => {
            const blob = new Blob([pngData], { type: 'image/png' });
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(blob);
        });
    }

    // CRC32计算函数
    static calculateCRC(data) {
        let crc = 0xffffffff;
        const crcTable = [];

        // 生成CRC表
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) {
                c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            }
            crcTable[n] = c;
        }

        // 计算CRC
        for (let i = 0; i < data.length; i++) {
            crc = crcTable[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
        }

        return crc ^ 0xffffffff;
    }
}

