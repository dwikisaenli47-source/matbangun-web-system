package com.example.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.example.data.local.dao.MaterialDao
import com.example.data.local.entity.DailyNeedEntity
import com.example.data.local.entity.PurchasedMaterialEntity

@Database(
    entities = [PurchasedMaterialEntity::class, DailyNeedEntity::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun materialDao(): MaterialDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                // Using fresh clean db name to ensure no old seed data remains
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "matbangun_fresh_project.db"
                ).build()
                INSTANCE = instance
                instance
            }
        }
    }
}
