document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const SITE_NAME = "الدليل الشامل لطلبة المدارس الصناعية بمحافظة جنوب سيناء";

    // 1. منطق الصفحة الرئيسية (index.html)
    const departmentsGrid = document.getElementById("departmentsGrid");
    if (departmentsGrid) {
        Object.values(workshopData).forEach(dept => {
            const card = document.createElement("a");
            card.className = `dept-card card-${dept.id}`;
            card.href = `department.html?dept=${dept.id}`;
            card.innerHTML = `
                <h3>${dept.title}</h3>
                <p>${dept.shortDesc}</p>
                <span class="view-badge">دخول القسم ←</span>
            `;
            departmentsGrid.appendChild(card);
        });
    }

    // 2. منطق صفحة القسم (department.html)
    const tabsNav = document.getElementById("tabsNav");
    if (tabsNav) {
        const deptId = params.get("dept") || "carpentry";
        document.body.classList.add(`theme-${deptId}`);
        const dept = workshopData[deptId];

        if (!dept) {
            document.body.innerHTML = "<h2 style='text-align:center;padding:50px;'>القسم غير موجود</h2>";
            return;
        }

        document.title = `${dept.title} - ${SITE_NAME}`;
        document.getElementById("deptTitle").textContent = dept.title;
        document.getElementById("deptAbout").textContent = dept.about;

        const urlCat = params.get("cat");
        let currentCategory = (urlCat === "curricula" || (urlCat && dept.categories.some(c => c.id === urlCat)))
            ? urlCat
            : dept.categories[0].id;

        const itemsGrid = document.getElementById("itemsGrid");
        const globalSearch = document.getElementById("globalSearch");

        // أزرار التصنيفات العادية
        dept.categories.forEach((cat, index) => {
            const btn = document.createElement("button");
            btn.className = `tab-btn ${cat.id === currentCategory ? "active" : ""}`;
            btn.textContent = `${index + 1}. ${cat.name}`;
            btn.onclick = () => {
                document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                currentCategory = cat.id;
                globalSearch.value = "";
                filterByCategory();
            };
            tabsNav.appendChild(btn);
        });

        // زر خانة المناهج الدراسية (يظهر تلقائياً في كل الـ 13 قسم)
        const currBtn = document.createElement("button");
        currBtn.className = `tab-btn curricula-tab-btn ${currentCategory === "curricula" ? "active" : ""}`;
        currBtn.textContent = `📚 المناهج الدراسية`;
        currBtn.onclick = () => {
            document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
            currBtn.classList.add("active");
            currentCategory = "curricula";
            globalSearch.value = "";
            renderCurricula();
        };
        tabsNav.appendChild(currBtn);

        function renderCurricula() {
            itemsGrid.innerHTML = "";
            if (!dept.curricula || dept.curricula.length === 0) {
                itemsGrid.innerHTML = `
                    <div class="empty-msg curricula-coming-soon">
                        <div class="coming-icon">⏳</div>
                        <h3>جاري العمل على إضافة المناهج</h3>
                        <p>سيتم توفير ملفات المناهج الدراسية الخاصة بـ ${dept.title} (الصف الأول والثاني والثالث) قريباً بإذن الله.</p>
                    </div>
                `;
                return;
            }

            dept.curricula.forEach(book => {
                const card = document.createElement("div");
                card.className = "item-card curriculum-card";
                card.innerHTML = `
                    <div class="curriculum-icon">📘</div>
                    <div class="item-card-body">
                        <span class="curriculum-grade">${book.grade}</span>
                        <h3>${book.title}</h3>
                        <p class="curriculum-desc">${book.description || ""}</p>
                        <div class="curriculum-actions">
                            <a href="${book.file}" target="_blank" rel="noopener noreferrer" class="curriculum-btn">فتح / تحميل PDF ←</a>
                        </div>
                    </div>
                `;
                itemsGrid.appendChild(card);
            });
        }

        function renderItems(items) {
            itemsGrid.innerHTML = "";
            if (items.length === 0) {
                itemsGrid.innerHTML = `<div class="empty-msg">لا توجد نتائج مطابقة لبحثك..</div>`;
                return;
            }
            items.forEach(item => {
                const card = document.createElement("a");
                card.className = "item-card";
                card.href = `item.html?dept=${dept.id}&id=${item.id}&cat=${item.category}`;
                card.innerHTML = `
                    <img src="${item.img}" alt="${item.name}">
                    <div class="item-card-body">
                        <h3>${item.name}</h3>
                        <span class="view-badge">اضغط للتفاصيل ←</span>
                    </div>
                `;
                itemsGrid.appendChild(card);
            });
        }

        function filterByCategory() {
            if (currentCategory === "curricula") {
                renderCurricula();
                return;
            }
            const filtered = dept.items.filter(item => item.category === currentCategory);
            renderItems(filtered);
        }

        globalSearch.addEventListener("input", () => {
            const q = globalSearch.value.trim().toLowerCase();
            if (q === "") {
                filterByCategory();
                return;
            }
            const filtered = dept.items.filter(item =>
                item.name.toLowerCase().includes(q) ||
                item.definition.toLowerCase().includes(q)
            );
            renderItems(filtered);
        });

        filterByCategory();
    }

    // 3. منطق صفحة التفاصيل (item.html)
    const detailCard = document.getElementById("detailCard");
    if (detailCard) {
        const deptId = params.get("dept") || "carpentry";
        document.body.classList.add(`theme-${deptId}`);
        const itemId = params.get("id");
        const dept = workshopData[deptId];
        const item = dept ? dept.items.find(i => i.id === itemId) : null;
        const catId = params.get("cat") || (item ? item.category : "");

        document.getElementById("backToDept").href = catId
            ? `department.html?dept=${deptId}&cat=${catId}`
            : `department.html?dept=${deptId}`;

        if (!item) {
            detailCard.innerHTML = "<h2 style='text-align:center;'>العنصر غير موجود</h2>";
            return;
        }

        const catObj = dept.categories.find(c => c.id === item.category);
        document.title = `${item.name} - ${SITE_NAME}`;
        document.getElementById("itemHeaderTitle").textContent = dept.title;
        document.getElementById("detailCat").textContent = catObj ? catObj.name : "";
        document.getElementById("detailName").textContent = item.name;
        document.getElementById("detailDef").textContent = item.definition;
        document.getElementById("detailBenefit").textContent = item.benefit;

        const detailImgEl = document.getElementById("detailImg");
        detailImgEl.src = item.img;
        detailImgEl.alt = item.name;

        const oldSecondBox = document.getElementById("secondImgBox");
        if (oldSecondBox) oldSecondBox.remove();

        if (item.img2) {
            const imagesWrapper = document.createElement("div");
            imagesWrapper.className = "detail-images-stack";
            
            const firstLabel = document.createElement("span");
            firstLabel.className = "img-caption";
            firstLabel.textContent = "صورة الجهاز / الوحدة بالورشة:";
            
            detailImgEl.parentNode.insertBefore(imagesWrapper, detailImgEl);
            imagesWrapper.appendChild(firstLabel);
            imagesWrapper.appendChild(detailImgEl);

            const secondBox = document.createElement("div");
            secondBox.id = "secondImgBox";
            secondBox.style.marginTop = "18px";
            secondBox.innerHTML = `
                <span class="img-caption">لوحة الشرح والمكونات التفصيلية:</span>
                <img src="${item.img2}" alt="شرح ${item.name}" class="detail-img">
            `;
            imagesWrapper.appendChild(secondBox);
        }

        // عرض الرمز الكهربائي في الدائرة (خاص بقسم الكهرباء)
        const oldSymbolBox = document.getElementById("symbolImgBox");
        if (oldSymbolBox) oldSymbolBox.remove();

        if (item.symbolImg) {
            const symbolBox = document.createElement("div");
            symbolBox.id = "symbolImgBox";
            symbolBox.style.marginTop = "18px";
            symbolBox.innerHTML = `
                <span class="img-caption">الرمز الكهربائي في الدائرة (Schematic Symbol):</span>
                <div style="background:#ffffff; padding:12px; border-radius:10px; text-align:center; margin-top:6px;">
                    <img src="${item.symbolImg}" alt="رمز ${item.name}" style="max-height:140px; width:auto; margin:0 auto;">
                </div>
            `;
            detailImgEl.parentNode.appendChild(symbolBox);
        }

        // عرض أيقونة/زرار فيديو الشرح على يوتيوب (إن وجد)
        const oldVideoBox = document.getElementById("videoBox");
        if (oldVideoBox) oldVideoBox.remove();

        if (item.videoUrl) {
            const videoBox = document.createElement("div");
            videoBox.id = "videoBox";
            videoBox.className = "info-block video-block";

            videoBox.innerHTML = `
                <h4>فيديو شرح مبسط:</h4>
                <a href="${item.videoUrl}" target="_blank" rel="noopener noreferrer" class="youtube-btn">
                    <span class="yt-icon">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                            <path d="M23.498 6.186a2.99 2.99 0 0 0-2.104-2.117C19.538 3.562 12 3.562 12 3.562s-7.538 0-9.394.507A2.99 2.99 0 0 0 .502 6.186C0 8.055 0 12 0 12s0 3.945.502 5.814a2.99 2.99 0 0 0 2.104 2.117c1.856.507 9.394.507 9.394.507s7.538 0 9.394-.507a2.99 2.99 0 0 0 2.104-2.117C24 15.945 24 12 24 12s0-3.945-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                    </span>
                    <span>مشاهدة فيديو الشرح على YouTube</span>
                </a>
            `;
            document.querySelector(".detail-info").appendChild(videoBox);
        }
        }
});