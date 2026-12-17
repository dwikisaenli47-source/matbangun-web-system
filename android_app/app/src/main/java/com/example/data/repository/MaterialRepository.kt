package com.example.data.repository

import com.example.data.local.dao.MaterialDao
import com.example.data.local.entity.DailyNeedEntity
import com.example.data.local.entity.PurchasedMaterialEntity
import kotlinx.coroutines.flow.Flow

class MaterialRepository(private val dao: MaterialDao) {
    val allPurchases: Flow<List<PurchasedMaterialEntity>> = dao.getAllPurchases()
    val allDailyNeeds: Flow<List<DailyNeedEntity>> = dao.getAllDailyNeeds()
    val activeDailyNeeds: Flow<List<DailyNeedEntity>> = dao.getActiveDailyNeeds()
    val totalExpense: Flow<Double?> = dao.getTotalExpense()

    fun getPurchasesByCategory(category: String): Flow<List<PurchasedMaterialEntity>> {
        return if (category == "Semua" || category.isBlank()) {
            dao.getAllPurchases()
        } else {
            dao.getPurchasesByCategory(category)
        }
    }

    suspend fun addPurchase(item: PurchasedMaterialEntity): Long {
        return dao.insertPurchase(item)
    }

    suspend fun updatePurchase(item: PurchasedMaterialEntity) {
        dao.updatePurchase(item)
    }

    suspend fun deletePurchase(item: PurchasedMaterialEntity) {
        dao.deletePurchase(item)
    }

    suspend fun addDailyNeed(item: DailyNeedEntity): Long {
        return dao.insertDailyNeed(item)
    }

    suspend fun updateDailyNeed(item: DailyNeedEntity) {
        dao.updateDailyNeed(item)
    }

    suspend fun deleteDailyNeed(item: DailyNeedEntity) {
        dao.deleteDailyNeed(item)
    }

    suspend fun markDailyNeedAsPurchased(need: DailyNeedEntity, unitPrice: Double, storeName: String): Long {
        dao.updateDailyNeed(need.copy(status = "Selesai / Diterima"))
        val purchase = PurchasedMaterialEntity(
            name = need.itemName,
            brand = "Sesuai Kebutuhan",
            unitPrice = unitPrice,
            quantity = need.requestedQty,
            unit = need.unit,
            totalPrice = unitPrice * need.requestedQty,
            purpose = need.purpose,
            category = need.category,
            purchasedAt = System.currentTimeMillis(),
            buyerName = need.requestedBy,
            storeName = storeName,
            isVerified = true
        )
        return dao.insertPurchase(purchase)
    }

    suspend fun clearAllData() {
        dao.deleteAllPurchases()
        dao.deleteAllDailyNeeds()
    }
}
