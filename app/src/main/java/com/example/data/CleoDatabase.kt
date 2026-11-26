package com.example.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [CleoProjectEntity::class],
    version = 1,
    exportSchema = false
)
abstract class CleoDatabase : RoomDatabase() {
    abstract fun projectDao(): CleoProjectDao

    companion object {
        @Volatile
        private var INSTANCE: CleoDatabase? = null

        fun getInstance(context: Context): CleoDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    CleoDatabase::class.java,
                    "cleo_studio.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
