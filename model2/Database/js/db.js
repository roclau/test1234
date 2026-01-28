/**
 * 艺术培训项目模拟模型 - 数据持久化层
 * 负责处理班级数据的加载、保存、计算与重置
 */

const Model2DB = {
    STORAGE_KEY: 'model2_activeData',
    DEFAULT_DATA: window.db ? window.db.classData : [],

    /**
     * 获取当前活动数据（优先从本地存储获取）
     */
    getData: function () {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Failed to parse stored data', e);
                return [...this.DEFAULT_DATA];
            }
        }
        return JSON.parse(JSON.stringify(this.DEFAULT_DATA));
    },

    /**
     * 保存数据到本地存储
     */
    saveData: function (data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    },

    /**
     * 重置数据到 Excel 原始状态
     */
    resetData: function () {
        localStorage.removeItem(this.STORAGE_KEY);
        return JSON.parse(JSON.stringify(this.DEFAULT_DATA));
    },

    /**
     * 核算逻辑：计算折后课单价
     * 公式：(课单价 * 套餐课时) / (套餐课时 + 赠送课时)
     */
    calculateDiscountedPrice: function (row) {
        const price = parseFloat(row['课单价']) || 0;
        const packageHours = parseFloat(row['套餐课时量']) || 0;
        const giftHours = parseFloat(row['赠送课时']) || 0;

        let discounted = 0;
        if ((packageHours + giftHours) > 0) {
            discounted = (price * packageHours) / (packageHours + giftHours);
        } else {
            discounted = price;
        }

        // 保留两位小数
        return Math.round(discounted * 100) / 100;
    },

    /**
     * 更新特定行的数据并重新核算
     */
    updateRow: function (data, index, field, value) {
        data[index][field] = value;

        // 触发公式关联核算
        if (['套餐课时量', '赠送课时', '课单价'].includes(field)) {
            data[index]['折后课单价'] = this.calculateDiscountedPrice(data[index]);
        }

        this.saveData(data);
        return data[index];
    }
};

// 导出到全局
window.Model2DB = Model2DB;
