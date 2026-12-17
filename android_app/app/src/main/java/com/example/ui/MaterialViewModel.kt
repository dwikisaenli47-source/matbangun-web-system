package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.local.AppDatabase
import com.example.data.local.entity.DailyNeedEntity
import com.example.data.local.entity.PurchasedMaterialEntity
import com.example.data.repository.MaterialRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

enum class UserRole {
    NONE,
    MANDOR,
    ADMIN
}

class MaterialViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: MaterialRepository
    val categories = listOf(
        "Semua",
        "Struktur & Cor",
        "Dinding & Bata",
        "Finishing & Cat",
        "Instalasi & Pipa",
        "Atap & Plafon",
        "Alat Kerja"
    )

    // User Role State: NONE (Role selection screen), MANDOR, or ADMIN
    private val _currentRole = MutableStateFlow(UserRole.NONE)
    val currentRole: StateFlow<UserRole> = _currentRole.asStateFlow()

    private val _selectedCategory = MutableStateFlow("Semua")
    val selectedCategory: StateFlow<String> = _selectedCategory.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    private val _currentNavIndex = MutableStateFlow(0)
    val currentNavIndex: StateFlow<Int> = _currentNavIndex.asStateFlow()

    // Dialog & bottom sheet visibility
    private val _showAddPurchaseSheet = MutableStateFlow(false)
    val showAddPurchaseSheet: StateFlow<Boolean> = _showAddPurchaseSheet.asStateFlow()

    private val _showAddNeedSheet = MutableStateFlow(false)
    val showAddNeedSheet: StateFlow<Boolean> = _showAddNeedSheet.asStateFlow()

    private val _selectedPurchaseDetail = MutableStateFlow<PurchasedMaterialEntity?>(null)
    val selectedPurchaseDetail: StateFlow<PurchasedMaterialEntity?> = _selectedPurchaseDetail.asStateFlow()

    private val _needToConvert = MutableStateFlow<DailyNeedEntity?>(null)
    val needToConvert: StateFlow<DailyNeedEntity?> = _needToConvert.asStateFlow()

    // Admin login dialog state
    private val _showAdminPasswordDialog = MutableStateFlow(false)
    val showAdminPasswordDialog: StateFlow<Boolean> = _showAdminPasswordDialog.asStateFlow()

    private val _adminPasswordError = MutableStateFlow<String?>(null)
    val adminPasswordError: StateFlow<String?> = _adminPasswordError.asStateFlow()

    // Feedback message (snackbar)
    private val _userFeedbackMessage = MutableStateFlow<String?>(null)
    val userFeedbackMessage: StateFlow<String?> = _userFeedbackMessage.asStateFlow()

    val allPurchases: StateFlow<List<PurchasedMaterialEntity>>
    val filteredPurchases: StateFlow<List<PurchasedMaterialEntity>>
    val allDailyNeeds: StateFlow<List<DailyNeedEntity>>
    val totalExpense: StateFlow<Double>

    init {
        val database = AppDatabase.getDatabase(application)
        repository = MaterialRepository(database.materialDao())

        allPurchases = repository.allPurchases.stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            emptyList()
        )

        allDailyNeeds = repository.allDailyNeeds.stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            emptyList()
        )

        totalExpense = repository.totalExpense.combine(allPurchases) { exp, purchases ->
            exp ?: purchases.sumOf { it.totalPrice }
        }.stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            0.0
        )

        filteredPurchases = combine(allPurchases, _selectedCategory, _searchQuery) { list, cat, query ->
            var result = list
            if (cat != "Semua") {
                result = result.filter { it.category.equals(cat, ignoreCase = true) }
            }
            if (query.isNotBlank()) {
                val q = query.trim().lowercase()
                result = result.filter {
                    it.name.lowercase().contains(q) ||
                    it.brand.lowercase().contains(q) ||
                    it.purpose.lowercase().contains(q) ||
                    it.category.lowercase().contains(q) ||
                    it.storeName.lowercase().contains(q)
                }
            }
            result
        }.stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            emptyList()
        )
    }

    // Role Selection
    fun selectMandorRole() {
        _currentRole.value = UserRole.MANDOR
        _currentNavIndex.value = 0
        _userFeedbackMessage.value = "Masuk sebagai Mandor (Dashboard Terbatas)"
    }

    fun openAdminLoginDialog() {
        _adminPasswordError.value = null
        _showAdminPasswordDialog.value = true
    }

    fun closeAdminLoginDialog() {
        _showAdminPasswordDialog.value = false
        _adminPasswordError.value = null
    }

    fun submitAdminPassword(password: String): Boolean {
        return if (password == "admin123") {
            _currentRole.value = UserRole.ADMIN
            _showAdminPasswordDialog.value = false
            _adminPasswordError.value = null
            _userFeedbackMessage.value = "Login Admin berhasil! Akses penuh dibuka."
            true
        } else {
            _adminPasswordError.value = "Password salah! Silakan coba lagi."
            false
        }
    }

    fun logoutToRoleSelection() {
        _currentRole.value = UserRole.NONE
        _currentNavIndex.value = 0
        _userFeedbackMessage.value = "Berhasil keluar ke pemilihan peran."
    }

    fun setSelectedCategory(category: String) {
        _selectedCategory.value = category
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun setNavIndex(index: Int) {
        _currentNavIndex.value = index
    }

    fun openAddPurchaseSheet(prefillNeed: DailyNeedEntity? = null) {
        _needToConvert.value = prefillNeed
        _showAddPurchaseSheet.value = true
    }

    fun closeAddPurchaseSheet() {
        _showAddPurchaseSheet.value = false
        _needToConvert.value = null
    }

    fun openAddNeedSheet() {
        _showAddNeedSheet.value = true
    }

    fun closeAddNeedSheet() {
        _showAddNeedSheet.value = false
    }

    fun openPurchaseDetail(item: PurchasedMaterialEntity) {
        _selectedPurchaseDetail.value = item
    }

    fun closePurchaseDetail() {
        _selectedPurchaseDetail.value = null
    }

    fun clearFeedbackMessage() {
        _userFeedbackMessage.value = null
    }

    fun saveNewPurchase(
        name: String,
        brand: String,
        unitPrice: Double,
        quantity: Double,
        unit: String,
        purpose: String,
        category: String,
        buyerName: String,
        storeName: String
    ) {
        viewModelScope.launch {
            val total = unitPrice * quantity
            val defaultBuyer = if (_currentRole.value == UserRole.MANDOR) "Mandor Lapangan" else "Admin / Pemilik"
            val purchase = PurchasedMaterialEntity(
                name = name.trim(),
                brand = brand.trim(),
                unitPrice = unitPrice,
                quantity = quantity,
                unit = unit.trim(),
                totalPrice = total,
                purpose = purpose.trim(),
                category = category,
                buyerName = if (buyerName.isBlank()) defaultBuyer else buyerName.trim(),
                storeName = storeName.trim(),
                purchasedAt = System.currentTimeMillis(),
                isVerified = _currentRole.value == UserRole.ADMIN
            )
            repository.addPurchase(purchase)

            // If converted from a daily need, update the daily need status
            _needToConvert.value?.let { need ->
                repository.updateDailyNeed(need.copy(status = "Selesai / Diterima"))
            }

            closeAddPurchaseSheet()
            _userFeedbackMessage.value = "Berhasil mencatat pembelian: $name (${formatRupiah(total)})"
        }
    }

    fun saveNewDailyNeed(
        itemName: String,
        requestedQty: Double,
        unit: String,
        purpose: String,
        urgency: String,
        category: String,
        requestedBy: String,
        notes: String
    ) {
        viewModelScope.launch {
            val defaultRequester = if (_currentRole.value == UserRole.MANDOR) "Mandor Lapangan" else "Admin"
            val need = DailyNeedEntity(
                itemName = itemName.trim(),
                requestedQty = requestedQty,
                unit = unit.trim(),
                purpose = purpose.trim(),
                urgency = urgency,
                category = category,
                status = "Dibutuhkan",
                requestedBy = if (requestedBy.isBlank()) defaultRequester else requestedBy.trim(),
                notes = notes.trim(),
                createdAt = System.currentTimeMillis()
            )
            repository.addDailyNeed(need)
            closeAddNeedSheet()
            _userFeedbackMessage.value = "Kebutuhan harian diajukan: $itemName"
        }
    }

    fun updateDailyNeedStatus(need: DailyNeedEntity, newStatus: String) {
        viewModelScope.launch {
            repository.updateDailyNeed(need.copy(status = newStatus))
            _userFeedbackMessage.value = "Status ${need.itemName} diubah ke $newStatus"
        }
    }

    fun deletePurchase(item: PurchasedMaterialEntity) {
        if (_currentRole.value != UserRole.ADMIN) {
            _userFeedbackMessage.value = "Akses ditolak: Hanya Admin yang dapat menghapus data!"
            return
        }
        viewModelScope.launch {
            repository.deletePurchase(item)
            closePurchaseDetail()
            _userFeedbackMessage.value = "Data pembelian dihapus"
        }
    }

    fun deleteDailyNeed(item: DailyNeedEntity) {
        if (_currentRole.value != UserRole.ADMIN) {
            _userFeedbackMessage.value = "Akses ditolak: Hanya Admin yang dapat menghapus kebutuhan!"
            return
        }
        viewModelScope.launch {
            repository.deleteDailyNeed(item)
            _userFeedbackMessage.value = "Daftar kebutuhan dihapus"
        }
    }

    fun clearAllData() {
        if (_currentRole.value != UserRole.ADMIN) return
        viewModelScope.launch {
            repository.clearAllData()
            _userFeedbackMessage.value = "Semua data material telah dikosongkan"
        }
    }

    companion object {
        fun formatRupiah(amount: Double): String {
            val format = NumberFormat.getNumberInstance(Locale("id", "ID"))
            return "Rp " + format.format(amount.toLong())
        }

        fun formatDate(timestamp: Long): String {
            val sdf = SimpleDateFormat("dd MMM yyyy, HH:mm", Locale("id", "ID"))
            return sdf.format(Date(timestamp))
        }

        fun formatShortDate(timestamp: Long): String {
            val sdf = SimpleDateFormat("dd MMM", Locale("id", "ID"))
            return sdf.format(Date(timestamp))
        }
    }
}
