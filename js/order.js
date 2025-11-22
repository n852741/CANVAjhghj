// الحصول على معلومات المنتج من URL
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('product');
const product = getProductById(productId);

// متغيرات الحساب
let currentDiscount = 0;
let currentDiscountCode = null;

// عرض معلومات المنتج
document.addEventListener('DOMContentLoaded', function() {
    if (!product) {
        alert('المنتج غير موجود!');
        window.location.href = 'index.html';
        return;
    }

    const productInfo = document.getElementById('product-info');
    productInfo.innerHTML = `
        <img src="images/fish-icon.svg" alt="${product.name}">
        <div>
            <h3>${product.name}</h3>
            <p>${formatPrice(product.price)}</p>
        </div>
    `;

    // حساب الإجمالي عند التحميل
    calculateTotal();

    // إضافة مستمعات الأحداث
    document.getElementById('quantity').addEventListener('input', calculateTotal);
    document.querySelectorAll('input[name="preparation"]').forEach(radio => {
        radio.addEventListener('change', calculateTotal);
    });
    document.getElementById('discountCode').addEventListener('input', handleDiscountCode);
    document.getElementById('order-form').addEventListener('submit', handleSubmit);
});

// حساب الإجمالي
function calculateTotal() {
    const quantity = parseInt(document.getElementById('quantity').value) || 1;
    const selectedPrep = document.querySelector('input[name="preparation"]:checked');
    const prepCost = parseInt(selectedPrep.dataset.price) || 0;
    const deliveryFee = 800;

    // حساب سعر المنتج
    const productTotal = product.price * quantity;
    
    // حساب التكلفة الكلية قبل الخصم
    const subtotal = productTotal + prepCost + deliveryFee;
    
    // حساب الخصم
    let discountAmount = 0;
    if (currentDiscount) {
        if (currentDiscount.type === 'percentage') {
            discountAmount = Math.floor((productTotal * currentDiscount.value) / 100);
        } else {
            discountAmount = currentDiscount.value;
        }
    }
    
    // الإجمالي النهائي
    const total = subtotal - discountAmount;

    // تحديث العرض
    document.getElementById('product-total').textContent = formatPrice(productTotal);
    
    if (prepCost > 0) {
        document.getElementById('prep-cost-row').style.display = 'flex';
        document.getElementById('prep-cost').textContent = formatPrice(prepCost);
    } else {
        document.getElementById('prep-cost-row').style.display = 'none';
    }
    
    if (discountAmount > 0) {
        document.getElementById('discount-row').style.display = 'flex';
        document.getElementById('discount-amount').textContent = '-' + formatPrice(discountAmount);
    } else {
        document.getElementById('discount-row').style.display = 'none';
    }
    
    document.getElementById('total-amount').textContent = formatPrice(total);
}

// معالجة كود الخصم
function handleDiscountCode(e) {
    const code = e.target.value.trim().toUpperCase();
    const messageDiv = document.getElementById('discount-message');
    
    if (code === '') {
        currentDiscount = 0;
        currentDiscountCode = null;
        messageDiv.textContent = '';
        messageDiv.className = 'discount-message';
        calculateTotal();
        return;
    }
    
    if (discountCodes[code]) {
        currentDiscount = discountCodes[code];
        currentDiscountCode = code;
        messageDiv.textContent = '✓ تم تطبيق الخصم: ' + currentDiscount.description;
        messageDiv.className = 'discount-message success';
    } else {
        currentDiscount = 0;
        currentDiscountCode = null;
        messageDiv.textContent = '✗ كود الخصم غير صحيح';
        messageDiv.className = 'discount-message error';
    }
    
    calculateTotal();
}

// معالجة إرسال النموذج
function handleSubmit(e) {
    e.preventDefault();
    
    const quantity = parseInt(document.getElementById('quantity').value);
    const customerName = document.getElementById('customerName').value.trim();
    const street = document.getElementById('street').value.trim();
    const landmark = document.getElementById('landmark').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const selectedPrep = document.querySelector('input[name="preparation"]:checked');
    const prepName = selectedPrep.parentElement.querySelector('span').textContent;
    const prepCost = parseInt(selectedPrep.dataset.price) || 0;
    
    // التحقق من الكمية
    if (quantity < 1) {
        alert('يرجى إدخال كمية صحيحة');
        return;
    }
    
    // حساب الإجمالي
    const productTotal = product.price * quantity;
    const deliveryFee = 800;
    let discountAmount = 0;
    
    if (currentDiscount) {
        if (currentDiscount.type === 'percentage') {
            discountAmount = Math.floor((productTotal * currentDiscount.value) / 100);
        } else {
            discountAmount = currentDiscount.value;
        }
    }
    
    const total = productTotal + prepCost + deliveryFee - discountAmount;
    
    // إنشاء رسالة واتساب
    let message = `*طلب جديد من موقع عالم السمك* 🐟\n\n`;
    message += `*معلومات العميل:*\n`;
    message += `الاسم: ${customerName}\n`;
    message += `الشارع: ${street}\n`;
    message += `معلم قريب: ${landmark}\n`;
    message += `رقم الهاتف: ${phone}\n\n`;
    message += `*تفاصيل الطلب:*\n`;
    message += `المنتج: ${product.name}\n`;
    message += `الكمية: ${quantity} كيلو\n`;
    message += `طريقة التحضير: ${prepName}\n\n`;
    message += `*الفاتورة:*\n`;
    message += `سعر المنتج: ${formatPrice(productTotal)}\n`;
    
    if (prepCost > 0) {
        message += `تكلفة التحضير: ${formatPrice(prepCost)}\n`;
    }
    
    message += `رسوم التوصيل: ${formatPrice(deliveryFee)}\n`;
    
    if (discountAmount > 0) {
        message += `الخصم (${currentDiscountCode}): -${formatPrice(discountAmount)}\n`;
    }
    
    message += `\n*الإجمالي: ${formatPrice(total)}*`;
    
    // إرسال إلى واتساب
    const whatsappNumber = '967781595851';
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
}
