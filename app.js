document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);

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

        document.title = `${dept.title} - دليلك داخل الورشة`;
        document.getElementById("deptTitle").textContent = dept.title;
        document.getElementById("deptAbout").textContent = dept.about;

        const urlCat = params.get("cat");
        let currentCategory = (urlCat && dept.categories.some(c => c.id === urlCat))
            ? urlCat
            : dept.categories[0].id;

        const itemsGrid = document.getElementById("itemsGrid");
        const globalSearch = document.getElementById("globalSearch");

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
        document.title = `${item.name} - دليلك داخل الورشة`;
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
    }
});