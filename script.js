// Bài tập 35 - Form đăng ký người dùng
// Nguyễn Bình Phước - MSSV: 231A010795

const KHOA_LUU = "phuoc_bai35_taikhoan";

const form = document.getElementById("formDangKy");
const oTen = document.getElementById("ten");
const oEmail = document.getElementById("email");
const oMatKhau = document.getElementById("matKhau");
const oDongY = document.getElementById("dongY");
const btnHien = document.getElementById("btnHien");
const btnDangKy = document.getElementById("btnDangKy");
const thongBao = document.getElementById("thongBao");

// Các quy tắc mật khẩu (tách riêng để vừa kiểm tra vừa hiện dấu ✔)
const quyTacMatKhau = {
  len: function (s) { return s.length >= 8; },
  upper: function (s) { return /[A-Z]/.test(s); },
  lower: function (s) { return /[a-z]/.test(s); },
  num: function (s) { return /[0-9]/.test(s); }
};

const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Ghi thông báo lỗi bằng textContent + đổi màu viền
function baoLoi(oNhap, idLoi, noiDung) {
  document.getElementById(idLoi).textContent = noiDung;
  if (oNhap) {
    oNhap.classList.toggle("sai", noiDung !== "");
    oNhap.classList.toggle("dung", noiDung === "");
  }
  return noiDung === "";
}

function kiemTraTen() {
  const ten = oTen.value.trim();
  if (!ten) return baoLoi(oTen, "loiTen", "Tên không được để trống.");
  if (ten.length < 2) return baoLoi(oTen, "loiTen", "Tên quá ngắn.");
  if (/[<>"'`]/.test(ten)) return baoLoi(oTen, "loiTen", "Tên chứa ký tự không hợp lệ.");
  return baoLoi(oTen, "loiTen", "");
}

function kiemTraEmail() {
  const email = oEmail.value.trim();
  if (!email) return baoLoi(oEmail, "loiEmail", "Email không được để trống.");
  if (!REGEX_EMAIL.test(email)) return baoLoi(oEmail, "loiEmail", "Định dạng email chưa đúng.");
  return baoLoi(oEmail, "loiEmail", "");
}

// Cập nhật danh sách điều kiện và trả về true nếu đạt hết
function capNhatDieuKien() {
  const mk = oMatKhau.value;
  let datHet = true;
  document.querySelectorAll("#dieuKien li").forEach(function (li) {
    const dat = quyTacMatKhau[li.dataset.rule](mk);
    li.classList.toggle("dat", dat);
    if (!dat) datHet = false;
  });
  return datHet;
}

function kiemTraMatKhau() {
  if (!oMatKhau.value) return baoLoi(oMatKhau, "loiMatKhau", "Mật khẩu không được để trống.");
  if (!capNhatDieuKien()) return baoLoi(oMatKhau, "loiMatKhau", "Mật khẩu chưa đủ các điều kiện bên trên.");
  return baoLoi(oMatKhau, "loiMatKhau", "");
}

function kiemTraDongY() {
  return baoLoi(null, "loiDongY", oDongY.checked ? "" : "Bạn phải đồng ý điều khoản để tiếp tục.");
}

// Kiểm tra theo thời gian thực
oTen.addEventListener("blur", kiemTraTen);
oEmail.addEventListener("blur", kiemTraEmail);
oMatKhau.addEventListener("input", capNhatDieuKien);
oMatKhau.addEventListener("blur", kiemTraMatKhau);
oDongY.addEventListener("change", kiemTraDongY);

// Nút Hiện / Ẩn mật khẩu
btnHien.addEventListener("click", function () {
  const dangAn = oMatKhau.type === "password";
  oMatKhau.type = dangAn ? "text" : "password";
  btnHien.textContent = dangAn ? "Ẩn" : "Hiện";
});

// Băm mật khẩu SHA-256 kèm "salt" ngẫu nhiên
function taoSalt() {
  const mang = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(mang, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
}

async function bamMatKhau(matKhau, salt) {
  const duLieu = new TextEncoder().encode(salt + matKhau);
  const ketQua = await crypto.subtle.digest("SHA-256", duLieu);
  return Array.from(new Uint8Array(ketQua), function (b) {
    return b.toString(16).padStart(2, "0");
  }).join("");
}

function docDanhSach() {
  try {
    const ds = JSON.parse(localStorage.getItem(KHOA_LUU) || "[]");
    return Array.isArray(ds) ? ds : [];
  } catch (loi) {
    return [];
  }
}

// ===== Sự kiện submit =====
form.addEventListener("submit", async function (e) {
  e.preventDefault();
  thongBao.hidden = true;

  const hopLe = [kiemTraTen(), kiemTraEmail(), kiemTraMatKhau(), kiemTraDongY()].every(Boolean);
  if (!hopLe) {
    // Đưa con trỏ tới ô lỗi đầu tiên
    const oLoi = form.querySelector(".sai");
    if (oLoi) oLoi.focus();
    return;
  }

  const email = oEmail.value.trim().toLowerCase();
  const danhSach = docDanhSach();
  if (danhSach.some(function (tk) { return tk.email === email; })) {
    baoLoi(oEmail, "loiEmail", "Email đã tồn tại, hãy dùng email khác.");
    oEmail.focus();
    return;
  }

  btnDangKy.disabled = true;
  btnDangKy.textContent = "Đang xử lý...";

  try {
    const salt = taoSalt();
    const taiKhoan = {
      ten: oTen.value.trim(),
      email: email,
      salt: salt,
      matKhauBam: await bamMatKhau(oMatKhau.value, salt),
      ngayTao: new Date().toLocaleString("vi-VN")
    };

    danhSach.push(taiKhoan);
    localStorage.setItem(KHOA_LUU, JSON.stringify(danhSach));

    thongBao.textContent = "✅ Đăng ký thành công! Xin chào " + taiKhoan.ten +
      " (" + taiKhoan.email + "). Tổng số tài khoản đã lưu: " + danhSach.length + ".";
    thongBao.hidden = false;

    form.reset();
    oMatKhau.type = "password";
    btnHien.textContent = "Hiện";
    form.querySelectorAll(".dung").forEach(function (o) { o.classList.remove("dung"); });
    capNhatDieuKien();
  } catch (loi) {
    thongBao.textContent = "Có lỗi khi lưu dữ liệu, vui lòng thử lại.";
    thongBao.hidden = false;
  } finally {
    btnDangKy.disabled = false;
    btnDangKy.textContent = "Tạo tài khoản";
  }
});
