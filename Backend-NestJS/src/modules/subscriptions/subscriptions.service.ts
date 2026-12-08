import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CheckoutPaymentDto, CreateSubscriptionDto } from './dto/subscriptions.dto';
import { SubscriptionsRepository } from './subscriptions.repository';

@Injectable()
export class SubscriptionsService {
  constructor(private readonly subscriptionsRepository: SubscriptionsRepository) {}

  async listSubscriptions(userId: string) {
    return this.subscriptionsRepository.listSubscriptions(userId);
  }

  async createSubscription(userId: string, dto: CreateSubscriptionDto) {
    return this.subscriptionsRepository.createSubscription(userId, dto.plan);
  }

  async getSubscription(id: string, userId: string) {
    const sub = await this.subscriptionsRepository.findSubscriptionById(id);
    if (!sub) throw new NotFoundException('Subscription not found');
    if (sub.userId !== userId) throw new ForbiddenException('Not your subscription');
    return sub;
  }

  async cancelSubscription(id: string, userId: string) {
    await this.getSubscription(id, userId);
    return this.subscriptionsRepository.cancelSubscription(id);
  }

  async listPayments(userId: string) {
    return this.subscriptionsRepository.listPayments(userId);
  }

  async checkout(userId: string, dto: CheckoutPaymentDto) {
    return this.subscriptionsRepository.createCheckoutPayment(
      userId,
      dto.plan,
      dto.amountCents,
      dto.currency,
    );
  }

  handleWebhook(payload: Record<string, unknown>) {
    return { received: true, eventType: payload.type ?? 'payment_intent.succeeded' };
  }
}
