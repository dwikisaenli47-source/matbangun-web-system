package com.example.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.example.data.local.entity.DailyNeedEntity
import com.example.data.local.entity.PurchasedMaterialEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface MaterialDao {
    // --- Purchased Materials ---
    @Query("SELECT * FROM purchased_materials ORDER BY purchasedAt DESC")
    fun getAllPurchases(): Flow<List<PurchasedMaterialEntity>>

    @Query("SELECT * FROM purchased_materials WHERE category = :category ORDER BY purchasedAt DESC")
    fun getPurchasesByCategory(category: String): Flow<List<PurchasedMaterialEntity>>

    @Query("SELECT * FROM purchased_materials WHERE id = :id LIMIT 1")
    suspend fun getPurchaseById(id: Long): PurchasedMaterialEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPurchase(item: PurchasedMaterialEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPurchases(items: List<PurchasedMaterialEntity>)

    @Update
    suspend fun updatePurchase(item: PurchasedMaterialEntity)

    @Delete
    suspend fun deletePurchase(item: PurchasedMaterialEntity)

    @Query("SELECT SUM(totalPrice) FROM purchased_materials")
    fun getTotalExpense(): Flow<Double?>

    @Query("SELECT COUNT(*) FROM purchased_materials")
    suspend fun getPurchaseCount(): Int

    // --- Daily Needs ---
    @Query("SELECT * FROM daily_material_needs ORDER BY CASE WHEN urgency = 'Mendesak' THEN 1 WHEN urgency = 'Hari ini' THEN 2 ELSE 3 END, createdAt DESC")
    fun getAllDailyNeeds(): Flow<List<DailyNeedEntity>>

    @Query("SELECT * FROM daily_material_needs WHERE status = 'Dibutuhkan' ORDER BY createdAt DESC")
    fun getActiveDailyNeeds(): Flow<List<DailyNeedEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDailyNeed(item: DailyNeedEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDailyNeeds(items: List<DailyNeedEntity>)

    @Update
    suspend fun updateDailyNeed(item: DailyNeedEntity)

    @Delete
    suspend fun deleteDailyNeed(item: DailyNeedEntity)

    @Query("SELECT COUNT(*) FROM daily_material_needs")
    suspend fun getDailyNeedsCount(): Int

    @Query("DELETE FROM purchased_materials")
    suspend fun deleteAllPurchases()

    @Query("DELETE FROM daily_material_needs")
    suspend fun deleteAllDailyNeeds()
}
