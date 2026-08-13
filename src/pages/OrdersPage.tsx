import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CardContainer,
  EmptyState,
  PageBanner,
  PageSeo,
  TextLink,
} from '../components/common'
import { PAYMENT_METHODS } from '../constants/paymentMethods'
import { ROUTES } from '../constants'
import { loadOrderSession, loadOrders } from '../features/order/orderStorage'
import type { Order } from '../types/order'
import { formatInr } from '../utils/currency'

function paymentLabel(method: Order['paymentMethod']): string {
  return PAYMENT_METHODS.find((item) => item.id === method)?.label ?? method
}

function statusLabel(status: Order['status']): string {
  return status === 'delivered' ? 'Delivered' : 'In transit'
}

export function OrdersPage() {
  const [orders] = useState(() => loadOrders())
  const [activeSession] = useState(() => loadOrderSession())

  return (
    <>
      <PageSeo page="orders" />
      <PageBanner title="Orders" subtitle="View your past and in-progress orders" />
      <div className="mx-auto mt-8 max-w-3xl space-y-4">
        {orders.length === 0 ? (
          <CardContainer>
            <EmptyState
              title="No orders yet"
              description="When you place an order, it will show up here."
            />
            <div className="mt-6 text-center">
              <TextLink to={ROUTES.PRODUCTS} label="Browse products" />
            </div>
          </CardContainer>
        ) : (
          orders.map((order) => {
            const canTrack =
              order.status === 'in_transit' && activeSession?.orderId === order.id

            return (
              <CardContainer key={order.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{order.id}</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      {new Date(order.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span
                    className={
                      order.status === 'delivered'
                        ? 'rounded-full bg-soft-green px-3 py-1 text-xs font-semibold text-primary'
                        : 'rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-secondary'
                    }
                  >
                    {statusLabel(order.status)}
                  </span>
                </div>

                <ul className="mt-4 space-y-1 text-sm text-text-secondary">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.name} × {item.quantity} — {formatInr(item.price * item.quantity)}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm">
                  <p className="text-text-secondary">
                    {paymentLabel(order.paymentMethod)}
                  </p>
                  <p className="font-semibold text-text-primary">
                    Total: {formatInr(order.total)}
                  </p>
                </div>

                {canTrack && (
                  <div className="mt-4">
                    <Link
                      to={ROUTES.SHIPPING}
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      Track shipment
                    </Link>
                  </div>
                )}
              </CardContainer>
            )
          })
        )}
      </div>
    </>
  )
}
