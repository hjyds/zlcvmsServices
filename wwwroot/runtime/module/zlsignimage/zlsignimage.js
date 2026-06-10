import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { EyeSignImageData, EyeSignImageHelper } from "/runtime/module/zlsignimage/zlsignimagehelper.js?v=[import-ver]";
export class ZLSignImage extends zlHrsElement {

    static links = {
        css: ["/runtime/module/zlsignimage/zlsignimage.css?v=[import-ver]"],
        js: ["/lib/html2canvas-1.4.2/html2canvas.min.js"],
    };
    #imgEle = null;
    #contentEle = null;
    #selectedLesion = null; // 选中的病灶标签
    #eyeRect = null; // 记录眼睛位置
    #eyeCenter = null; // 记录眼睛中心位置
    #partContent = null; // 病损标记
    #direction = "left"; // 眼侧
    #isSpecialArea = false; // 是否存在特殊区域
    #eyeContainer = null;
    #parts = null;
    #option = {}
    get selectedLesion() {
        return this.#selectedLesion;
    }

    get direction() {
        return this.#direction;
    }

    constructor() {
        super();
    }

    get AllowEdit() {
        return true;
    }

    #onlyRead = true;

    set onlyRead(val) {
        if (val !== this.#onlyRead) {
            this.#onlyRead = val;
            if (val === true) {
                this.Container.querySelector(".container").style["pointerEvents"] = "none";
                this.Container.querySelector(".sign").style.display = "none";
            } else {
                this.Container.querySelector(".container").style["pointerEvents"] = "";
                this.Container.querySelector(".sign").style.display = "";
            }
        }
        this.#updateCenterPostion();
    }

    /**
     * 更新位置和中心点
     */
    #updateCenterPostion() {
        this.#eyeRect = this.#imgEle.getBoundingClientRect();
        this.#eyeCenter = {
            x: this.#eyeRect.left + this.#eyeRect.width / 2,
            y: this.#eyeRect.top + this.#eyeRect.height / 2
        }
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            return;
        }

        this.Container.innerHTML = `<div class="container" style="pointer-events: none;">
            <div class="row mt-1">
                <div class="px-3">
                    <div class="eye-canvas">
                        <img src="" class="eye-canvas-img"/>
                        <div class="eye-canvas-div"></div>
                    </div>
                </div>
                <div class="col sign" style="display:none;">
                    <label class="col-form-label">病损标记</label>
                    <div class="eye-list">
                    </div>
                </div>
            </div>
        </div>`;
        this.#eyeContainer = this.querySelector(".eye-canvas")
        this.#imgEle = this.Container.querySelector(".eye-canvas-img");
        this.#contentEle = this.Container.querySelector(".eye-canvas-div");
        this.#partContent = this.Container.querySelector(".eye-list");
    }

    /**
     * 通过文档方式初始化
     * @param {any} option
     */
    async Init(option) {
        this.#option = { ... this.#option, ...option };
        let { data } = await EyeSignImageHelper.parseSignIamgeFromUrl(option.DocPath);
        let { baseImage, part, result, direction } = data;
        this.#direction = direction;
        await this.#InitImage(baseImage);
        this.#InitContent(result);
        this.#initSign(part);
    }

    /**
     * 通过option配置初始化
     * @param {any} option
     */
    async InitOption(option) {
        this.#option = { ... this.#option, ...option };
        let docPath = this.#option.DocPath;
        let direction = this.#option.direction || "left";
        this.#direction = direction;
        let part = this.#option.part || "";
        if (docPath) {
            let { data } = await EyeSignImageHelper.parseSignIamgeFromUrl(option.DocPath);
            let { baseImage, part, result } = data;
            await this.#InitImage(baseImage);
            this.#InitContent(result);
            this.#initSign(part);
        } else {
            let baseImage = EyeSignImageData.eyeDirection.find(a => a.direction === direction).url
            await this.#InitImage(baseImage);
            let findPart = EyeSignImageData._partData.find(a => a.name === part);
            if (!findPart) {
                part = "视网膜";
            }
            this.#initSign(part);
        }
    }

    async InitLesion(parts) {
        this.#parts = parts;
        this.#createSignElement(parts);
        this.setSignInteraction(parts);
    }

    async InitBseIamges(url) {
        await this.#InitImage(url);
    }

    async InitImagesBlob(blob) {
        let { data } = await EyeSignImageHelper.parsePNGMetadata(blob);
        let { baseImage, result } = data;
        await this.#InitImage(baseImage);
        this.#InitContent(result);
    }

    #InitImage(url) {
        return new Promise(r => {
            this.#imgEle.src = url;
            this.#imgEle.onload = () => {
                this.#updateCenterPostion();
                r();
            }
        })
    }

    get fileBlob() {
        return (async () => {
            const blob = await this.#saveSign();
            const file = new File([blob], this.#option.Id, {
                type: "image/png"
            });
            return file;
        })()
    }

    async blobData() {
        const blob = await this.#saveSign();
        return blob;
    }

    get partsName() {
        let allInfo = this.#contentEle.querySelectorAll(".placed-lesion");//document.querySelectorAll(".eye-canvas-div .placed-lesion");
        let result = new Set();
        for (let item of allInfo) {
            result.add(item.dataset.lesion || "")
        }
        return [...result].join(",");
    }

    #InitContent(infos) {
        let container = this.#contentEle;
        infos.forEach((info) => {
            let ele = this.#createLesionElement(info.styles, info.lesion);
            container.append(ele);
            this.setupLesionInteractions(ele);
        })
    }

    #initSign(partName) {
        let parts = EyeSignImageData._partData.find(a => a.name === partName);
        if (!parts) throw new Error("获取部位出错");
        this.#parts = parts;
        this.#isSpecialArea = parts.specailArea;
        this.#createSignElement(parts);
        this.setSignInteraction(parts);
    }

    async #saveSign() {
        let showImage = await EyeSignImageHelper.imagetoBase64(this.#eyeContainer);
        let baseImageUrl = new URLPattern(this.#imgEle.src)
        let baseImage = `${baseImageUrl.pathname}?${baseImageUrl.search}`;
        let allInfo = this.#contentEle.querySelectorAll(".placed-lesion");//document.querySelectorAll(".eye-canvas-div .placed-lesion");
        let result = [];
        for (let item of allInfo) {
            item.classList.remove("selected");
            item.style.cursor = "";
            let res = await EyeSignImageHelper.extractStylesWithBase64(item.outerHTML);
            let lesion = item.dataset.lesion || "";
            res.forEach(a => {
                a.lesion = lesion;
            });
            result.push(...res);
        }
        let part = this.#parts.name;
        let info = {
            baseImage,
            result,
            part,
            direction: this.#direction
        }
        let blob = await EyeSignImageHelper.generatePNGWithMetadata(showImage, info);
        return blob;
    }

    #createLesionElement(lesionPosInfo, lesion) {
        let ele = document.createElement('div');
        ele.className = "placed-lesion";
        let styleString = "";
        ele.dataset.lesion = lesion;
        for (let i in lesionPosInfo) {
            styleString += `${i}:${lesionPosInfo[i]};`
        }
        ele.style.cssText = styleString;
        return ele;
    }

    #createSignElement(parts) {
        this.#partContent.innerHTML = parts.imgs.map(part => `
                    <div class="eye-item" title="${part.name}" data-lesion="${part.name}">
                        <img src="${part.url}" class="eye-img"/>
                    </div>`).join("");
    }

    // 设置病灶交互功能
    setupLesionInteractions(lesion) {
        let _this = this;
        let startX, startY, startLeft, startTop;
        const cornerSize = 7;
        const miniSize = 15; // 最小尺寸
        let startDrag = false;
        let resizeDirection = ''; // 用于记录当前拖动方向
        let specailArea = null;
        // 点击选择
        lesion.addEventListener('click', function (e) {
            e.stopPropagation();
            selectLesion(this);
        });

        // 划过四个角的位置
        lesion.addEventListener("mousemove", function (e) {
            // 开启拖动或未选中时不处理
            if (startDrag || !this.classList.contains("selected")) return;
            let tag = e.currentTarget;
            const rect = tag.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // 检测是否在四个角区域
            const inTopLeft = x < cornerSize && y < cornerSize;
            const inTopRight = x > rect.width - cornerSize && y < cornerSize;
            const inBottomLeft = x < cornerSize && y > rect.height - cornerSize;
            const inBottomRight = x > rect.width - cornerSize && y > rect.height - cornerSize;

            // 设置相应的鼠标样式
            if (inTopLeft) {
                tag.style.cursor = 'nw-resize';
                resizeDirection = 'tl';
            } else if (inTopRight) {
                tag.style.cursor = 'ne-resize';
                resizeDirection = 'tr';
            } else if (inBottomLeft) {
                tag.style.cursor = 'sw-resize';
                resizeDirection = 'bl';
            } else if (inBottomRight) {
                tag.style.cursor = 'se-resize';
                resizeDirection = 'br';
            } else {
                tag.style.cursor = '';
                resizeDirection = '';
            }
        })

        // 开始拖动
        lesion.addEventListener('mousedown', function (e) {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            startDrag = true;
            _this.#updateCenterPostion();
            // 如果是控制拖动大小
            if (resizeDirection) {
                let tag = e.currentTarget;
                const startX = e.clientX;
                const startWidth = parseInt(tag.style.width);
                const startHeight = parseInt(tag.style.height);
                const startLeft = parseInt(tag.style.left);
                const startTop = parseInt(tag.style.top);
                const aspectRatio = startWidth / startHeight; // 计算原始宽高比

                function doResize(e) {
                    const dx = e.clientX - startX;
                    let newWidth = startWidth;
                    let newHeight = startHeight;
                    let newLeft = startLeft;

                    if (resizeDirection.includes('l')) { // 左侧（左上/左下）
                        newWidth = Math.max(miniSize, startWidth - dx);
                        newHeight = newWidth / aspectRatio;
                        newLeft = startLeft + (startWidth - newWidth);
                    }
                    else if (resizeDirection.includes('r')) { // 右侧（右上/右下）
                        newWidth = Math.max(miniSize, startWidth + dx);
                        newHeight = newWidth / aspectRatio;
                    }

                    // 计算中心点偏移（保持中心点不变）
                    const centerX = startLeft + startWidth / 2;
                    const centerY = startTop + startHeight / 2;

                    // 更新标签样式
                    tag.style.width = newWidth + 'px';
                    tag.style.height = newHeight + 'px';
                    tag.style.left = (centerX - newWidth / 2) + 'px';
                    tag.style.top = (centerY - newHeight / 2) + 'px';
                }

                function stopResize() {
                    startDrag = false;
                    document.removeEventListener('mousemove', doResize);
                    document.removeEventListener('mouseup', stopResize);
                }

                document.addEventListener('mousemove', doResize);
                document.addEventListener('mouseup', stopResize);
            } else {
                if (_this.#isSpecialArea) {
                    specailArea = _this.createSpecialArea({ ..._this.#parts.specailAreaOption.positon, direction: _this.#direction });
                    _this.#eyeContainer.append(specailArea);
                }

                this.style.cursor = 'grabbing';
                startX = e.clientX;
                startY = e.clientY;
                startLeft = parseInt(this.style.left);
                startTop = parseInt(this.style.top);

                // 选中当前病灶
                selectLesion(this);

                // 设置拖动状态
                document.addEventListener('mousemove', dragLesion);
                document.addEventListener('mouseup', endDragLesion);
            }
        });

        // 拖动中
        function dragLesion(e) {
            let selectedLesion = _this.selectedLesion;
            if (!selectedLesion) return;
            e.preventDefault();

            // 计算移动距离
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            // 更新位置
            selectedLesion.style.left = `${startLeft + dx}px`;
            selectedLesion.style.top = `${startTop + dy}px`;
        }

        // 结束拖动
        function endDragLesion() {
            try {
                let selectedLesion = _this.selectedLesion;
                if (!selectedLesion) return;

                selectedLesion.style.cursor = 'grab';

                // 确保位置有效
                if (!constrainToCircle(selectedLesion)) {
                    // 恢复原位置
                    selectedLesion.style.left = `${startLeft}px`;
                    selectedLesion.style.top = `${startTop}px`;
                }
            } catch {

            } finally {
                if (specailArea) {
                    specailArea.remove();
                }
                startDrag = false;
                lesion.style.cursor = '';
                resizeDirection = '';
                // 清理事件监听
                document.removeEventListener('mousemove', dragLesion);
                document.removeEventListener('mouseup', endDragLesion);
            }
        }


        // 选择病灶
        function selectLesion(lesion) {
            let selectedLesion = _this.selectedLesion;
            // 取消之前的选择
            if (selectedLesion) {
                selectedLesion.classList.remove('selected');
            }
            // 选择新的病灶
            _this.#selectedLesion = lesion;
            _this.#selectedLesion.classList.add('selected');
            document.addEventListener('keydown', handleDelete);

        }

        // Delete事件处理函数
        function handleDelete(e) {
            let selectedLesion = _this.selectedLesion;
            if (e.key === 'Delete' && selectedLesion) {
                // 删除标签
                selectedLesion.remove();
                _this.#selectedLesion = null;
                // 移除事件监听
                document.removeEventListener('keydown', handleDelete);
            }
        }


        function clearLesion(lesion) {
            // 取消之前的选择
            if (selectedLesion) {
                selectedLesion.classList.remove('selected');
            }
            // 选择新的病灶
            selectedLesion = lesion;
            selectedLesion.classList.add('selected');
            selectedLesion.classList.remove('selected');
            // 更新缩放控制
        }


        // 约束病灶在圆形区域内
        function constrainToCircle(lesion) {
            if (_this.#isSpecialArea) {
                const lesionRect = lesion.getBoundingClientRect();
                const lesionCenter = {
                    x: lesionRect.left + lesionRect.width / 2,
                    y: lesionRect.top + lesionRect.height / 2
                };
                const eles = document.elementsFromPoint(lesionCenter.x, lesionCenter.y);
                // 首先计算病损标记是否在特殊区域
                const findEle = Array.from(eles).find(ele => ele === specailArea);
                if (!findEle) return false;
                let rect = findEle.getBoundingClientRect();
                // 再进行精确计算是否在背景色的特殊区域中（计算椭圆范围）
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const a = rect.width / 2;
                const b = rect.height / 2;

                // 计算鼠标位置相对于椭圆中心的坐标
                const x = lesionCenter.x - centerX;
                const y = lesionCenter.y - centerY;
                // 判断是否在椭圆内
                const isInside = (x * x) / (a * a) + (y * y) / (b * b) <= 1;
                return isInside;

            } else {
                const lesionRect = lesion.getBoundingClientRect();
                const lesionCenter = {
                    x: lesionRect.left + lesionRect.width / 2,
                    y: lesionRect.top + lesionRect.height / 2
                };
                const eyeRadius = _this.#eyeRect.width / 2;
                const eyeCenter = _this.#eyeCenter;
                // 计算病灶中心到圆心的距离
                const dx = lesionCenter.x - eyeCenter.x;
                const dy = lesionCenter.y - eyeCenter.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // 计算病灶角到圆心的最大距离
                const lesionRadius = Math.sqrt(
                    Math.pow(lesionRect.width / 2, 2) +
                    Math.pow(lesionRect.height / 2, 2)
                );

                if (distance + lesionRadius > eyeRadius) {
                    // 需要调整位置
                    const angle = Math.atan2(dy, dx);
                    const maxDistance = eyeRadius - lesionRadius;

                    if (maxDistance > 0) {
                        // 计算新的中心位置
                        const newCenterX = eyeCenter.x + maxDistance * Math.cos(angle);
                        const newCenterY = eyeCenter.y + maxDistance * Math.sin(angle);

                        // 转换为相对于眼底图的位置
                        const newLeft = newCenterX - lesionRect.width / 2 - _this.#eyeRect.left;
                        const newTop = newCenterY - lesionRect.height / 2 - _this.#eyeRect.top;

                        lesion.style.left = `${newLeft}px`;
                        lesion.style.top = `${newTop}px`;
                        return true;
                    }
                    return false;
                }
                return true;
            }
        }
    }

    setSignInteraction(parts) {
        let _this = this;
        let isSpecialArea = parts.specailArea || false;
        let specailArea = null;
        let activeLesion = null;
        let eyeBackground = this.#contentEle;
        let eyeRect = this.#eyeRect //locationControll.contentRect;
        let eyeRadius = eyeRect.width / 2;

        let lesionItems = this.#partContent.querySelectorAll('.eye-item');

        // 设置病灶库拖拽
        lesionItems.forEach(item => {
            item.addEventListener('mousedown', startDrag);
        });

        // 检查病灶是否在圆形区域内
        function checkPositionInCircle(lesion) {
            if (isSpecialArea) {
                const lesionRect = lesion.getBoundingClientRect();
                const lesionCenter = {
                    x: lesionRect.left + lesionRect.width / 2,
                    y: lesionRect.top + lesionRect.height / 2
                };
                const eles = document.elementsFromPoint(lesionCenter.x, lesionCenter.y);
                // 首先计算病损标记是否在特殊区域
                const findEle = Array.from(eles).find(ele => ele === specailArea);
                if (!findEle) return false;
                let rect = findEle.getBoundingClientRect();
                // 再进行精确计算是否在背景色的特殊区域中（计算椭圆范围）
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const a = rect.width / 2;
                const b = rect.height / 2;

                // 计算鼠标位置相对于椭圆中心的坐标
                const x = event.clientX - centerX;
                const y = event.clientY - centerY;
                // 判断是否在椭圆内
                const isInside = (x * x) / (a * a) + (y * y) / (b * b) <= 1;
                return isInside;

            } else {
                let eyeCenter = _this.#eyeCenter;
                const lesionRect = lesion.getBoundingClientRect();
                const lesionCenter = {
                    x: lesionRect.left + lesionRect.width / 2,
                    y: lesionRect.top + lesionRect.height / 2
                };

                // 计算病灶中心到圆心的距离
                const dx = lesionCenter.x - eyeCenter.x;
                const dy = lesionCenter.y - eyeCenter.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // 计算病灶角到圆心的最大距离
                const lesionRadius = Math.sqrt(
                    Math.pow(lesionRect.width / 2, 2) +
                    Math.pow(lesionRect.height / 2, 2)
                );

                return distance + lesionRadius <= eyeRadius;
            }

        }

        // 开始拖拽
        function startDrag(e) {
            if (e.button !== 0) return;
            e.stopPropagation();
            let urlSrcPar = new URLPattern(e.currentTarget.querySelector("img").src)
            let urlSrc = `${urlSrcPar.pathname}?${urlSrcPar.search}`;
            _this.#updateCenterPostion();
            if (isSpecialArea) {
                specailArea = _this.createSpecialArea({ ...parts.specailAreaOption.positon, direction: _this.#direction })
                _this.#eyeContainer.append(specailArea);
            }
            eyeRect = _this.#eyeRect;
            eyeRadius = eyeRect.width / 2;
            // 创建新病灶
            activeLesion = document.createElement('div');
            activeLesion.className = 'active-lesion';
            activeLesion.style.backgroundImage = `url(${urlSrc})`;
            activeLesion.style.width = '40px';
            activeLesion.style.height = '40px';
            activeLesion.dataset.lesion = this.dataset.lesion;

            // 计算鼠标在病灶内的偏移量（相对于眼底图）
            const mouseX = e.clientX - eyeRect.left;
            const mouseY = e.clientY - eyeRect.top;

            // 初始位置（使鼠标位于病灶中心）
            activeLesion.style.left = `${mouseX - 40}px`;
            activeLesion.style.top = `${mouseY - 40}px`;

            eyeBackground.appendChild(activeLesion);
            // 设置拖拽状态
            document.addEventListener('mousemove', drag);
            document.addEventListener('mouseup', endDrag);

            e.preventDefault();
        }

        // 拖拽中
        function drag(e) {
            if (!activeLesion) return;

            // 计算相对于眼底图的位置
            const mouseX = e.clientX - eyeRect.left;
            const mouseY = e.clientY - eyeRect.top;

            // 更新病灶位置（鼠标位于病灶中心）
            activeLesion.style.left = `${mouseX - parseInt(activeLesion.style.width) / 2}px`;
            activeLesion.style.top = `${mouseY - parseInt(activeLesion.style.height) / 2}px`;
        }

        // 结束拖拽
        function endDrag(e) {
            if (!activeLesion) return;
            try {

                // 检查是否在圆形区域内
                const isValid = checkPositionInCircle(activeLesion);

                if (isValid) {
                    // 转换为正式病灶
                    activeLesion.className = 'placed-lesion';
                    activeLesion.style.opacity = '1';
                    // 设置交互功能
                    _this.setupLesionInteractions(activeLesion);

                    // 选中新病灶
                    // selectLesion(activeLesion);
                } else {
                    // 移除无效病灶
                    eyeBackground.removeChild(activeLesion);
                }
            } catch { }
            finally {
                // 清理事件监听
                document.removeEventListener('mousemove', drag);
                document.removeEventListener('mouseup', endDrag);

                activeLesion = null;
                if (specailArea) {
                    specailArea.remove();
                }
            }

        }
    }


    createSpecialArea(postion) {
        let specailArea = document.createElement(`div`);
        specailArea.className = "eye-special-area";
        // 是否对称
        if (postion.direction === "right") {
            // 判断是否有旋转
            if (postion.transform) {
                let str = postion.transform;
                const matches = str.match(/\d+\.?\d*/g);
                const number = matches ? matches[0] : 0;
                postion.transform = `rotate(-${parseFloat(number)}deg)`;
            }
            postion.right = postion.left;
            delete postion.left;
        }
        let styleString = "";
        for (let i in postion) {
            styleString += `${i}:${postion[i]};`
        }
        specailArea.style.cssText = styleString;
        return specailArea;
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister("zl-signimage", ZLSignImage);
    }
}

//zlHtmlElement.zlCustomRegister("zl-signimage", ZLSignImage);