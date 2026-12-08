import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CheckoutPaymentDto, CreateSubscriptionDto } from './dto/subscriptions.dto';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('Subscriptions & Payments')
@ApiBearerAuth('JWT-auth')
@Controller()
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('subscriptions')
  @ResponseMessage('Subscriptions retrieved')
  async listSubscriptions(@CurrentUser() user: AuthenticatedUser) {
    return this.subscriptionsService.listSubscriptions(user.id);
  }

  @Post('subscriptions')
  @ResponseMessage('Subscription created')
  async createSubscription(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateSubscriptionDto,
  ) {
    return this.subscriptionsService.createSubscription(user.id, dto);
  }

  @Get('subscriptions/:subscriptionId')
  @ResponseMessage('Subscription retrieved')
  async getSubscription(
    @Param('subscriptionId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.subscriptionsService.getSubscription(id, user.id);
  }

  @Post('subscriptions/:subscriptionId/cancel')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Subscription cancelled')
  async cancelSubscription(
    @Param('subscriptionId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.subscriptionsService.cancelSubscription(id, user.id);
  }

  @Get('payments')
  @ResponseMessage('Payments retrieved')
  async listPayments(@CurrentUser() user: AuthenticatedUser) {
    return this.subscriptionsService.listPayments(user.id);
  }

  @Post('payments/checkout')
  @ResponseMessage('Checkout completed')
  async checkout(@CurrentUser() user: AuthenticatedUser, @Body() dto: CheckoutPaymentDto) {
    return this.subscriptionsService.checkout(user.id, dto);
  }

  @Public()
  @Post('payments/webhooks')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Webhook processed')
  webhook(@Body() payload: Record<string, unknown>) {
    return this.subscriptionsService.handleWebhook(payload);
  }
}
