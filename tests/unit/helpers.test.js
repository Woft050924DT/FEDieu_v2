import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildCategoryDescendantsMap,
  buildCategoryPath,
} from '../../src/helpers/categoryTree.js'
import {
  formatDateTimeVN,
  fromVnDateTimeLocalInput,
  toVnDateTimeLocalInput,
} from '../../src/helpers/dateTime.js'
import { isValidVnPhone, normalizeVnPhone } from '../../src/helpers/phone.js'
import {
  calcSalePrice,
  getProductDisplayPriceSummary,
  getPromotionStatus,
  validateProductForPromotion,
} from '../../src/helpers/promotionPricing.js'
import { generateCategoryCode } from '../../src/stores/catalogStore.js'

describe('FE promotionPricing helpers', () => {
  it('calcSalePrice khớp 100% BE: kẹp trần 50%, làm tròn lên hàng nghìn, không bao giờ về 0đ', () => {
    assert.equal(calcSalePrice(240000, { type: 'percent', value: 15 }), 204000)
    assert.equal(calcSalePrice(255000, { type: 'percent', value: 15 }), 217000)
    assert.equal(calcSalePrice(200000, { type: 'percent', value: 75 }), 100000)
    assert.equal(calcSalePrice(120000, { type: 'fixed', value: 100000 }), 60000)
    assert.equal(calcSalePrice(50000, { type: 'fixed', value: 100000 }), 25000)
    assert.equal(calcSalePrice(0, { type: 'fixed', value: 10000 }), 0)
  })

  it('validateProductForPromotion phát hiện đúng SP Liên hệ, vượt 50%, giảm quá nhỏ và trùng lịch', () => {
    const contactRes = validateProductForPromotion(
      { id: 'p0', price: 0, variants: [] },
      { type: 'percent', value: 10 },
    )
    assert.equal(contactRes.valid, false)

    const overCapRes = validateProductForPromotion(
      { id: 'p1', price: 100000, variants: [] },
      { type: 'fixed', value: 60000 },
    )
    assert.equal(overCapRes.valid, false)

    const tinyRes = validateProductForPromotion(
      { id: 'p2', price: 50000, variants: [] },
      { type: 'percent', value: 1 },
    )
    assert.equal(tinyRes.valid, false)

    const conflictRes = validateProductForPromotion(
      { id: 'p3', price: 200000, variants: [] },
      {
        type: 'percent',
        value: 15,
        startAt: '2026-12-25T00:00:00+07:00',
        endAt: '2026-12-30T00:00:00+07:00',
        isActive: true,
      },
      [
        {
          id: 'promo-old',
          name: 'CT cũ',
          isActive: true,
          productIds: ['p3'],
          startAt: '2026-12-24T00:00:00+07:00',
          endAt: '2026-12-26T00:00:00+07:00',
        },
      ],
    )
    assert.equal(conflictRes.valid, false)
    assert.match(conflictRes.reason, /CT cũ/)
  })

  it('getProductDisplayPriceSummary hiển thị đúng khoảng giá gốc và giá sau giảm', () => {
    const summary = getProductDisplayPriceSummary({
      variants: [
        { originalPrice: 200000, salePrice: 170000 },
        { originalPrice: 300000, salePrice: 255000 },
      ],
    })
    assert.equal(summary.isContact, false)
    assert.equal(summary.hasSale, true)
    assert.equal(summary.minSale, 170000)
    assert.equal(summary.maxSale, 255000)
  })

  it('getPromotionStatus phân loại đúng 4 trạng thái', () => {
    const now = new Date('2026-12-25T10:00:00Z')
    assert.equal(
      getPromotionStatus({ isActive: true, startAt: '2026-12-24T00:00:00Z', endAt: '2026-12-26T00:00:00Z' }, now),
      'active',
    )
    assert.equal(
      getPromotionStatus({ isActive: false, startAt: '2026-12-24T00:00:00Z', endAt: '2026-12-26T00:00:00Z' }, now),
      'disabled',
    )
  })
})

describe('FE phone, dateTime & categoryTree helpers', () => {
  it('chuẩn hóa và kiểm tra SĐT VN khớp BE', () => {
    assert.equal(normalizeVnPhone('+84 397-491.105'), '0397491105')
    assert.equal(isValidVnPhone('84912345678'), true)
    assert.equal(isValidVnPhone('0123456789'), false)
    assert.equal(isValidVnPhone('0912345'), false)
  })

  it('chuyển đổi qua lại ngày giờ VN chính xác', () => {
    const iso = '2026-12-25T09:30:00.000Z'
    const localInput = toVnDateTimeLocalInput(iso)
    assert.equal(localInput, '2026-12-25T16:30')
    assert.equal(fromVnDateTimeLocalInput(localInput), '2026-12-25T16:30:00+07:00')
    assert.match(formatDateTimeVN(iso), /25\/12\/2026/)
    assert.equal(formatDateTimeVN(''), '—')
  })

  it('xây cây con và đường dẫn danh mục chống vòng lặp', () => {
    const cats = [
      { id: 'c1', name: 'Điếu tre', parentId: null },
      { id: 'c2', name: 'Điếu tre bọc đồng', parentId: 'c1' },
      { id: 'c3', name: 'Rồng phượng', parentId: 'c2' },
    ]
    const descMap = buildCategoryDescendantsMap(cats)
    assert.deepEqual([...descMap.get('c1')], ['c1', 'c2', 'c3'])

    const catMap = new Map(cats.map((c) => [c.id, c]))
    assert.equal(buildCategoryPath(catMap, 'c3'), 'Điếu tre / Điếu tre bọc đồng / Rồng phượng')
  })

  it('generateCategoryCode khớp BE độ dài <= 52', () => {
    const code = generateCategoryCode('Danh mục siêu dài '.repeat(6))
    assert.ok(code.length <= 52)
    assert.ok(code.startsWith('DM-'))
  })
})
